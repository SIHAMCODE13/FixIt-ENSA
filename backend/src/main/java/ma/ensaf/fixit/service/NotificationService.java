package ma.ensaf.fixit.service;

import ma.ensaf.fixit.dto.response.NotificationResponse;
import ma.ensaf.fixit.entity.Notification;
import ma.ensaf.fixit.entity.Role;
import ma.ensaf.fixit.entity.Ticket;
import ma.ensaf.fixit.entity.User;
import ma.ensaf.fixit.exception.ForbiddenException;
import ma.ensaf.fixit.exception.ResourceNotFoundException;
import ma.ensaf.fixit.mapper.EntityMapper;
import ma.ensaf.fixit.repository.NotificationRepository;
import ma.ensaf.fixit.repository.UserRepository;
import ma.ensaf.fixit.security.SecurityUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void notify(User recipient, Ticket ticket, String message) {
        Notification n = new Notification();
        n.setUser(recipient);
        n.setTicket(ticket);
        n.setMessage(message.length() > 300 ? message.substring(0, 297) + "..." : message);
        notificationRepository.save(n);
    }

    @Transactional
    public void notifyAdmins(Ticket ticket, String message, Long exceptUserId) {
        for (User admin : userRepository.findByRoleAndActiveTrueOrderByFullNameAsc(Role.ADMIN)) {
            if (!admin.getId().equals(exceptUserId)) {
                notify(admin, ticket, message);
            }
        }
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> latest() {
        Long uid = SecurityUtils.currentPrincipal().getId();
        return notificationRepository.findTop30ByUserIdOrderByCreatedAtDescIdDesc(uid).stream()
                .map(EntityMapper::notification).toList();
    }

    @Transactional(readOnly = true)
    public long unreadCount() {
        return notificationRepository.countByUserIdAndReadFlagFalse(SecurityUtils.currentPrincipal().getId());
    }

    @Transactional
    public NotificationResponse markRead(Long id) {
        Long uid = SecurityUtils.currentPrincipal().getId();
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification introuvable"));
        if (!n.getUser().getId().equals(uid)) {
            throw new ForbiddenException("Cette notification ne vous appartient pas");
        }
        n.setReadFlag(true);
        return EntityMapper.notification(n);
    }

    @Transactional
    public void markAllRead() {
        notificationRepository.markAllRead(SecurityUtils.currentPrincipal().getId());
    }
}
