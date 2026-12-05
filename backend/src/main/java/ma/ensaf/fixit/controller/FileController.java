package ma.ensaf.fixit.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import ma.ensaf.fixit.service.FileStorageService;
import ma.ensaf.fixit.service.TicketService;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;

@RestController
@RequestMapping("/api/files")
@Tag(name = "Fichiers")
public class FileController {

    private final TicketService ticketService;
    private final FileStorageService storage;

    public FileController(TicketService ticketService, FileStorageService storage) {
        this.ticketService = ticketService;
        this.storage = storage;
    }

    @GetMapping("/{filename:.+}")
    @Operation(summary = "Télécharger une photo (réservé aux personnes ayant accès au signalement)")
    public ResponseEntity<Resource> get(@PathVariable String filename) {
        Resource resource = ticketService.loadPhoto(filename);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(storage.contentTypeOf(filename)))
                .cacheControl(CacheControl.maxAge(Duration.ofHours(1)).cachePrivate())
                .body(resource);
    }
}
