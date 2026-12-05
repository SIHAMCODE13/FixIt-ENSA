package ma.ensaf.fixit.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ResolveRequest(
        @NotBlank(message = "Une note de résolution est obligatoire")
        @Size(max = 500, message = "La note ne doit pas dépasser 500 caractères") String note) {
}
