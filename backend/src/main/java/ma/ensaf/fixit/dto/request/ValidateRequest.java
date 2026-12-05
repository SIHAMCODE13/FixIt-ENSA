package ma.ensaf.fixit.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ValidateRequest(
        @NotNull(message = "La décision est obligatoire") Boolean approved,
        @Size(max = 500, message = "Le commentaire ne doit pas dépasser 500 caractères") String comment) {
}
