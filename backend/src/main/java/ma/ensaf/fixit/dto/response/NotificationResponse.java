package ma.ensaf.fixit.dto.response;

import java.time.LocalDateTime;

public record NotificationResponse(Long id, Long ticketId, String message, boolean read, LocalDateTime createdAt) {
}
