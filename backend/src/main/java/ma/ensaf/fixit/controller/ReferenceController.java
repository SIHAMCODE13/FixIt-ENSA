package ma.ensaf.fixit.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import ma.ensaf.fixit.dto.request.BuildingRequest;
import ma.ensaf.fixit.dto.request.CategoryRequest;
import ma.ensaf.fixit.dto.request.RoomRequest;
import ma.ensaf.fixit.dto.response.BuildingResponse;
import ma.ensaf.fixit.dto.response.CategoryResponse;
import ma.ensaf.fixit.dto.response.RoomResponse;
import ma.ensaf.fixit.service.ReferenceService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@Tag(name = "Référentiels")
public class ReferenceController {

    private final ReferenceService referenceService;

    public ReferenceController(ReferenceService referenceService) {
        this.referenceService = referenceService;
    }

    @GetMapping("/categories")
    @Operation(summary = "Catégories de problèmes")
    public List<CategoryResponse> categories() {
        return referenceService.categories();
    }

    @GetMapping("/buildings")
    @Operation(summary = "Bâtiments")
    public List<BuildingResponse> buildings() {
        return referenceService.buildings();
    }

    @GetMapping("/rooms")
    @Operation(summary = "Salles (filtrables par bâtiment)")
    public List<RoomResponse> rooms(@RequestParam(required = false) Long buildingId) {
        return referenceService.rooms(buildingId);
    }

    @PostMapping("/categories")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Ajouter une catégorie (ADMIN)")
    public ResponseEntity<CategoryResponse> createCategory(@Valid @RequestBody CategoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(referenceService.createCategory(request));
    }

    @PostMapping("/buildings")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Ajouter un bâtiment (ADMIN)")
    public ResponseEntity<BuildingResponse> createBuilding(@Valid @RequestBody BuildingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(referenceService.createBuilding(request));
    }

    @PostMapping("/rooms")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Ajouter une salle (ADMIN)")
    public ResponseEntity<RoomResponse> createRoom(@Valid @RequestBody RoomRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(referenceService.createRoom(request));
    }
}
