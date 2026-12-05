package ma.ensaf.fixit.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import ma.ensaf.fixit.entity.ProfileType;
import ma.ensaf.fixit.entity.Role;

public record UserCreateRequest(
        @NotBlank(message = "Le nom complet est obligatoire") @Size(max = 120) String fullName,
        @NotBlank(message = "L'email est obligatoire") @Email(message = "Email invalide") @Size(max = 150) String email,
        @NotBlank(message = "Le mot de passe est obligatoire")
        @Size(min = 6, max = 72, message = "Le mot de passe doit contenir entre 6 et 72 caractères") String password,
        @NotNull(message = "Le rôle est obligatoire") Role role,
        @NotNull(message = "Le profil est obligatoire") ProfileType profileType,
        @Size(max = 30) String phone) {
}
