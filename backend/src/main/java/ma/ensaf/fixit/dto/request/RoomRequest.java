package ma.ensaf.fixit.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RoomRequest(
        @NotBlank(message = "Le nom est obligatoire") @Size(max = 80) String name,
        @NotNull(message = "Le bâtiment est obligatoire") Long buildingId) {
}
