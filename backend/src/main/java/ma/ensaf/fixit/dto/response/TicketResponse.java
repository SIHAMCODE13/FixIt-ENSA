package ma.ensaf.fixit.dto.response;

import ma.ensaf.fixit.entity.Priority;
import ma.ensaf.fixit.entity.TicketStatus;

import java.time.LocalDateTime;

public record TicketResponse(
        Long id, String title, String description, TicketStatus status, Priority priority,
        Long categoryId, String categoryName,
        Long buildingId, String buildingName,
        Long roomId, String roomName,
        Long reporterId, String reporterName,
        Long assignedToId, String assignedToName,
        String photoFilename, String resolutionNote, String validationComment,
        LocalDateTime createdAt, LocalDateTime updatedAt,
        LocalDateTime assignedAt, LocalDateTime resolvedAt, LocalDateTime closedAt) {
}
