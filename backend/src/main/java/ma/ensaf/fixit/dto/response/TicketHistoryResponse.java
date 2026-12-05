package ma.ensaf.fixit.dto.response;

import ma.ensaf.fixit.entity.TicketStatus;

import java.time.LocalDateTime;

public record TicketHistoryResponse(Long id, Long actorId, String actorName, TicketStatus fromStatus,
                                    TicketStatus toStatus, String comment, LocalDateTime createdAt) {
}
