package ma.ensaf.fixit.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import ma.ensaf.fixit.dto.request.AssignRequest;
import ma.ensaf.fixit.dto.request.ResolveRequest;
import ma.ensaf.fixit.dto.request.TicketCreateRequest;
import ma.ensaf.fixit.dto.request.ValidateRequest;
import ma.ensaf.fixit.dto.response.PageResponse;
import ma.ensaf.fixit.dto.response.TicketHistoryResponse;
import ma.ensaf.fixit.dto.response.TicketResponse;
import ma.ensaf.fixit.entity.Priority;
import ma.ensaf.fixit.entity.TicketStatus;
import ma.ensaf.fixit.service.TicketService;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/api/tickets")
@Tag(name = "Signalements")
public class TicketController {

    private static final Set<String> SORTABLE = Set.of("id", "title", "status", "priority", "createdAt", "updatedAt");

    private final TicketService ticketService;

    public TicketController(TicketService ticketService) {
        this.ticketService = ticketService;
    }

    @GetMapping
    @Operation(summary = "Recherche paginée (filtrée automatiquement selon le rôle)")
    public PageResponse<TicketResponse> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) TicketStatus status,
            @RequestParam(required = false) Long category,
            @RequestParam(required = false) Long building,
            @RequestParam(required = false) Priority priority,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        String property = SORTABLE.contains(sortBy) ? sortBy : "createdAt";
        Sort.Direction dir = "asc".equalsIgnoreCase(direction) ? Sort.Direction.ASC : Sort.Direction.DESC;
        Sort sort = Sort.by(dir, property);
        if (!property.equals("id")) {
            sort = sort.and(Sort.by(Sort.Direction.DESC, "id"));
        }
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), sort);
        return ticketService.search(q, status, category, building, priority, pageable);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Détail d'un signalement")
    public TicketResponse get(@PathVariable Long id) {
        return ticketService.get(id);
    }

    @GetMapping("/{id}/history")
    @Operation(summary = "Historique des changements de statut")
    public List<TicketHistoryResponse> history(@PathVariable Long id) {
        return ticketService.history(id);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN','STUDENT')")
    @Operation(summary = "Créer un signalement (formulaire multipart avec photo optionnelle)")
    public ResponseEntity<TicketResponse> create(
            @Valid @ModelAttribute TicketCreateRequest request,
            @RequestPart(value = "photo", required = false) MultipartFile photo) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ticketService.create(request, photo));
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Affecter ou réaffecter à un technicien (ADMIN)")
    public TicketResponse assign(@PathVariable Long id, @Valid @RequestBody AssignRequest request) {
        return ticketService.assign(id, request);
    }

    @PatchMapping("/{id}/start")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "Démarrer l'intervention (technicien affecté)")
    public TicketResponse start(@PathVariable Long id) {
        return ticketService.start(id);
    }

    @PatchMapping("/{id}/resolve")
    @PreAuthorize("hasRole('TECHNICIAN')")
    @Operation(summary = "Déclarer la réparation effectuée (technicien affecté)")
    public TicketResponse resolve(@PathVariable Long id, @Valid @RequestBody ResolveRequest request) {
        return ticketService.resolve(id, request);
    }

    @PatchMapping("/{id}/validate")
    @PreAuthorize("hasAnyRole('ADMIN','STUDENT')")
    @Operation(summary = "Valider (clôture) ou refuser la réparation (demandeur ou ADMIN)")
    public TicketResponse validate(@PathVariable Long id, @Valid @RequestBody ValidateRequest request) {
        return ticketService.validate(id, request);
    }
}
