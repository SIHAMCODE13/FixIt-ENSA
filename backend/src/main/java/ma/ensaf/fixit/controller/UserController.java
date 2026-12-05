package ma.ensaf.fixit.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import ma.ensaf.fixit.dto.request.UserCreateRequest;
import ma.ensaf.fixit.dto.request.UserUpdateRequest;
import ma.ensaf.fixit.dto.response.PageResponse;
import ma.ensaf.fixit.dto.response.UserResponse;
import ma.ensaf.fixit.entity.Role;
import ma.ensaf.fixit.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Utilisateurs (ADMIN)")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @Operation(summary = "Lister / rechercher les comptes")
    public PageResponse<UserResponse> list(@RequestParam(required = false) String q,
                                           @RequestParam(required = false) Role role,
                                           @RequestParam(defaultValue = "0") int page,
                                           @RequestParam(defaultValue = "10") int size) {
        return userService.search(q, role, page, size);
    }

    @GetMapping("/technicians")
    @Operation(summary = "Techniciens actifs (pour l'affectation)")
    public List<UserResponse> technicians() {
        return userService.technicians();
    }

    @PostMapping
    @Operation(summary = "Créer un compte")
    public ResponseEntity<UserResponse> create(@Valid @RequestBody UserCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.create(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Modifier un compte (rôle, statut, mot de passe...)")
    public UserResponse update(@PathVariable Long id, @Valid @RequestBody UserUpdateRequest request) {
        return userService.update(id, request);
    }
}
