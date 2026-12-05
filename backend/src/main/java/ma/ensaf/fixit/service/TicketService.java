package ma.ensaf.fixit.service;

import ma.ensaf.fixit.dto.request.AssignRequest;
import ma.ensaf.fixit.dto.request.ResolveRequest;
import ma.ensaf.fixit.dto.request.TicketCreateRequest;
import ma.ensaf.fixit.dto.request.ValidateRequest;
import ma.ensaf.fixit.dto.response.PageResponse;
import ma.ensaf.fixit.dto.response.TicketHistoryResponse;
import ma.ensaf.fixit.dto.response.TicketResponse;
import ma.ensaf.fixit.entity.*;
import ma.ensaf.fixit.exception.BadRequestException;
import ma.ensaf.fixit.exception.ForbiddenException;
import ma.ensaf.fixit.exception.ResourceNotFoundException;
import ma.ensaf.fixit.mapper.EntityMapper;
import ma.ensaf.fixit.repository.*;
import ma.ensaf.fixit.security.SecurityUtils;
import ma.ensaf.fixit.security.UserPrincipal;
import org.springframework.core.io.Resource;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Cœur métier : création, consultation, affectation et workflow des statuts.
 * NEW -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED (ou retour à IN_PROGRESS si la réparation est refusée).
 */
@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final TicketHistoryRepository historyRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final BuildingRepository buildingRepository;
    private final RoomRepository roomRepository;
    private final NotificationService notifications;
    private final FileStorageService storage;

    public TicketService(TicketRepository ticketRepository, TicketHistoryRepository historyRepository,
                         UserRepository userRepository, CategoryRepository categoryRepository,
                         BuildingRepository buildingRepository, RoomRepository roomRepository,
                         NotificationService notifications, FileStorageService storage) {
        this.ticketRepository = ticketRepository;
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.buildingRepository = buildingRepository;
        this.roomRepository = roomRepository;
        this.notifications = notifications;
        this.storage = storage;
    }

    // ------------------------------------------------------------------ lecture

    @Transactional(readOnly = true)
    public PageResponse<TicketResponse> search(String q, TicketStatus status, Long categoryId, Long buildingId,
                                               Priority priority, Pageable pageable) {
        UserPrincipal me = SecurityUtils.currentPrincipal();
        Specification<Ticket> spec = Specification
                .where(TicketSpecifications.visibleTo(me.getId(), me.getRole()))
                .and(TicketSpecifications.filters(q, status, categoryId, buildingId, priority));
        Page<Ticket> page = ticketRepository.findAll(spec, pageable);
        return PageResponse.of(page.map(EntityMapper::ticket));
    }

    @Transactional(readOnly = true)
    public TicketResponse get(Long id) {
        Ticket t = find(id);
        checkAccess(SecurityUtils.currentPrincipal(), t);
        return EntityMapper.ticket(t);
    }

    @Transactional(readOnly = true)
    public List<TicketHistoryResponse> history(Long id) {
        Ticket t = find(id);
        checkAccess(SecurityUtils.currentPrincipal(), t);
        return historyRepository.findByTicketIdOrderByCreatedAtAscIdAsc(id).stream()
                .map(EntityMapper::history).toList();
    }

    @Transactional(readOnly = true)
    public Resource loadPhoto(String filename) {
        Ticket t = ticketRepository.findByPhotoPath(filename)
                .orElseThrow(() -> new ResourceNotFoundException("Photo introuvable"));
        checkAccess(SecurityUtils.currentPrincipal(), t);
        return storage.load(filename);
    }

    // ------------------------------------------------------------------ création

    @Transactional
    public TicketResponse create(TicketCreateRequest req, MultipartFile photo) {
        User me = currentUser();
        Category category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Catégorie introuvable"));
        Building building = buildingRepository.findById(req.getBuildingId())
                .orElseThrow(() -> new ResourceNotFoundException("Bâtiment introuvable"));
        Room room = roomRepository.findById(req.getRoomId())
                .orElseThrow(() -> new ResourceNotFoundException("Salle introuvable"));
        if (!room.getBuilding().getId().equals(building.getId())) {
            throw new BadRequestException("La salle sélectionnée n'appartient pas à ce bâtiment");
        }

        Ticket t = new Ticket();
        t.setTitle(req.getTitle().trim());
        t.setDescription(req.getDescription().trim());
        t.setCategory(category);
        t.setBuilding(building);
        t.setRoom(room);
        t.setReporter(me);
        t.setPriority(req.getPriority() != null ? req.getPriority() : Priority.MEDIUM);
        t.setStatus(TicketStatus.NEW);
        if (photo != null && !photo.isEmpty()) {
            t.setPhotoPath(storage.store(photo));
        }
        ticketRepository.save(t);

        addHistory(t, me, null, TicketStatus.NEW, "Signalement créé");
        notifications.notifyAdmins(t, "Nouveau signalement #" + t.getId() + " : " + t.getTitle(), me.getId());
        return EntityMapper.ticket(t);
    }

    // ------------------------------------------------------------------ workflow

    @Transactional
    public TicketResponse assign(Long id, AssignRequest req) {
        User admin = currentUser();
        Ticket t = find(id);
        if (t.getStatus() == TicketStatus.RESOLVED || t.getStatus() == TicketStatus.CLOSED) {
            throw new BadRequestException("Un signalement résolu ou clôturé ne peut plus être affecté");
        }
        User tech = userRepository.findById(req.technicianId())
                .orElseThrow(() -> new ResourceNotFoundException("Technicien introuvable"));
        if (tech.getRole() != Role.TECHNICIAN || !tech.isActive()) {
            throw new BadRequestException("L'utilisateur sélectionné n'est pas un technicien actif");
        }

        User previous = t.getAssignedTo();
        TicketStatus from = t.getStatus();
        t.setAssignedTo(tech);
        t.setAssignedAt(LocalDateTime.now());
        t.setStatus(TicketStatus.ASSIGNED);
        if (req.priority() != null) t.setPriority(req.priority());

        boolean reassigned = previous != null;
        addHistory(t, admin, from, TicketStatus.ASSIGNED,
                (reassigned ? "Réaffecté à " : "Affecté à ") + tech.getFullName());

        tell(tech, admin, t, "Le signalement #" + t.getId() + " vous a été affecté : " + t.getTitle());
        tell(t.getReporter(), admin, t, "Votre signalement #" + t.getId() + " est pris en charge par " + tech.getFullName());
        if (previous != null && !previous.getId().equals(tech.getId())) {
            tell(previous, admin, t, "Le signalement #" + t.getId() + " ne vous est plus affecté");
        }
        return EntityMapper.ticket(t);
    }

    @Transactional
    public TicketResponse start(Long id) {
        User me = currentUser();
        Ticket t = find(id);
        requireAssignedTechnician(me, t);
        requireStatus(t, TicketStatus.ASSIGNED, "démarrée");

        t.setStatus(TicketStatus.IN_PROGRESS);
        addHistory(t, me, TicketStatus.ASSIGNED, TicketStatus.IN_PROGRESS, "Intervention démarrée");
        tell(t.getReporter(), me, t, "L'intervention sur votre signalement #" + t.getId() + " a démarré");
        return EntityMapper.ticket(t);
    }

    @Transactional
    public TicketResponse resolve(Long id, ResolveRequest req) {
        User me = currentUser();
        Ticket t = find(id);
        requireAssignedTechnician(me, t);
        requireStatus(t, TicketStatus.IN_PROGRESS, "résolue");

        String note = req.note().trim();
        t.setStatus(TicketStatus.RESOLVED);
        t.setResolutionNote(note);
        t.setResolvedAt(LocalDateTime.now());
        addHistory(t, me, TicketStatus.IN_PROGRESS, TicketStatus.RESOLVED, note);
        tell(t.getReporter(), me, t, "Signalement #" + t.getId() + " : réparation effectuée, merci de la valider");
        notifications.notifyAdmins(t, "Signalement #" + t.getId() + " résolu par " + me.getFullName()
                + ", en attente de validation", me.getId());
        return EntityMapper.ticket(t);
    }

    @Transactional
    public TicketResponse validate(Long id, ValidateRequest req) {
        User me = currentUser();
        Ticket t = find(id);
        boolean isReporter = t.getReporter().getId().equals(me.getId());
        if (me.getRole() != Role.ADMIN && !isReporter) {
            throw new ForbiddenException("Seul le demandeur ou un administrateur peut valider la réparation");
        }
        if (me.getRole() == Role.TECHNICIAN) {
            throw new ForbiddenException("Un technicien ne peut pas valider sa propre intervention");
        }
        requireStatus(t, TicketStatus.RESOLVED, "validée");

        String comment = req.comment() == null || req.comment().isBlank() ? null : req.comment().trim();
        if (Boolean.TRUE.equals(req.approved())) {
            t.setStatus(TicketStatus.CLOSED);
            t.setClosedAt(LocalDateTime.now());
            t.setValidationComment(comment);
            addHistory(t, me, TicketStatus.RESOLVED, TicketStatus.CLOSED,
                    comment != null ? "Réparation validée : " + comment : "Réparation validée");
            if (t.getAssignedTo() != null) {
                tell(t.getAssignedTo(), me, t, "Réparation validée pour le signalement #" + t.getId());
            }
            notifications.notifyAdmins(t, "Signalement #" + t.getId() + " clôturé", me.getId());
        } else {
            if (comment == null) {
                throw new BadRequestException("Un motif est obligatoire pour refuser la réparation");
            }
            t.setStatus(TicketStatus.IN_PROGRESS);
            t.setResolvedAt(null);
            t.setValidationComment(comment);
            addHistory(t, me, TicketStatus.RESOLVED, TicketStatus.IN_PROGRESS, "Réparation refusée : " + comment);
            if (t.getAssignedTo() != null) {
                tell(t.getAssignedTo(), me, t, "Réparation refusée sur le signalement #" + t.getId() + " : " + comment);
            }
            notifications.notifyAdmins(t, "Réparation refusée sur le signalement #" + t.getId(), me.getId());
        }
        return EntityMapper.ticket(t);
    }

    // ------------------------------------------------------------------ utilitaires

    private User currentUser() {
        return userRepository.findById(SecurityUtils.currentPrincipal().getId())
                .orElseThrow(() -> new ForbiddenException("Utilisateur introuvable"));
    }

    private Ticket find(Long id) {
        return ticketRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Signalement #" + id + " introuvable"));
    }

    private void checkAccess(UserPrincipal p, Ticket t) {
        boolean allowed = switch (p.getRole()) {
            case ADMIN -> true;
            case TECHNICIAN -> t.getAssignedTo() != null && t.getAssignedTo().getId().equals(p.getId());
            case STUDENT -> t.getReporter().getId().equals(p.getId());
        };
        if (!allowed) {
            throw new ForbiddenException("Vous n'avez pas accès à ce signalement");
        }
    }

    private void requireAssignedTechnician(User me, Ticket t) {
        if (me.getRole() != Role.TECHNICIAN || t.getAssignedTo() == null
                || !t.getAssignedTo().getId().equals(me.getId())) {
            throw new ForbiddenException("Ce signalement n'est pas affecté à votre compte");
        }
    }

    private void requireStatus(Ticket t, TicketStatus expected, String action) {
        if (t.getStatus() != expected) {
            throw new BadRequestException("Transition invalide : le signalement doit être au statut " + expected
                    + " pour être " + action + " (statut actuel : " + t.getStatus() + ")");
        }
    }

    private void addHistory(Ticket t, User actor, TicketStatus from, TicketStatus to, String comment) {
        TicketHistory h = new TicketHistory();
        h.setTicket(t);
        h.setActor(actor);
        h.setFromStatus(from);
        h.setToStatus(to);
        h.setComment(comment == null ? null : (comment.length() > 500 ? comment.substring(0, 497) + "..." : comment));
        historyRepository.save(h);
    }

    /** Notifie un utilisateur sauf s'il est lui-même l'auteur de l'action. */
    private void tell(User recipient, User actor, Ticket t, String message) {
        if (!recipient.getId().equals(actor.getId())) {
            notifications.notify(recipient, t, message);
        }
    }
}
