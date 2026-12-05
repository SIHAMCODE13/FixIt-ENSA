package ma.ensaf.fixit.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record BuildingRequest(@NotBlank(message = "Le nom est obligatoire") @Size(max = 80) String name) {
}
