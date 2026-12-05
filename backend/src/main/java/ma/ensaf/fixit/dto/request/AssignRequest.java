package ma.ensaf.fixit.dto.request;

import jakarta.validation.constraints.NotNull;
import ma.ensaf.fixit.entity.Priority;

public record AssignRequest(
        @NotNull(message = "Le technicien est obligatoire") Long technicianId,
        Priority priority) {
}
