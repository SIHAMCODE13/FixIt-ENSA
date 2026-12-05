package ma.ensaf.fixit.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import ma.ensaf.fixit.entity.ProfileType;
import ma.ensaf.fixit.entity.Role;

/** Le mot de passe est optionnel : vide ou absent = inchangé. */
public record UserUpdateRequest(
        @NotBlank(message = "Le nom complet est obligatoire") @Size(max = 120) String fullName,
        @NotNull(message = "Le rôle est obligatoire") Role role,
        @NotNull(message = "Le profil est obligatoire") ProfileType profileType,
        @Size(max = 30) String phone,
        @NotNull(message = "Le statut est obligatoire") Boolean active,
        @Size(max = 72) String password) {
}
