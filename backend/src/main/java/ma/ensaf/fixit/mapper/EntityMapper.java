package ma.ensaf.fixit.mapper;

import ma.ensaf.fixit.dto.response.*;
import ma.ensaf.fixit.entity.*;

/** Conversions entité -> DTO. À appeler dans une transaction (associations LAZY). */
public final class EntityMapper {

    private EntityMapper() {
    }

    public static UserResponse user(User u) {
        return new UserResponse(u.getId(), u.getFullName(), u.getEmail(), u.getRole(), u.getProfileType(),
                u.getPhone(), u.isActive(), u.getCreatedAt());
    }

    public static CategoryResponse category(Category c) {
        return new CategoryResponse(c.getId(), c.getName(), c.getDescription());
    }

    public static BuildingResponse building(Building b) {
        return new BuildingResponse(b.getId(), b.getName());
    }

    public static RoomResponse room(Room r) {
        return new RoomResponse(r.getId(), r.getName(), r.getBuilding().getId(), r.getBuilding().getName());
    }

    public static TicketResponse ticket(Ticket t) {
        User assigned = t.getAssignedTo();
        return new TicketResponse(
                t.getId(), t.getTitle(), t.getDescription(), t.getStatus(), t.getPriority(),
                t.getCategory().getId(), t.getCategory().getName(),
                t.getBuilding().getId(), t.getBuilding().getName(),
                t.getRoom().getId(), t.getRoom().getName(),
                t.getReporter().getId(), t.getReporter().getFullName(),
                assigned != null ? assigned.getId() : null,
                assigned != null ? assigned.getFullName() : null,
                t.getPhotoPath(), t.getResolutionNote(), t.getValidationComment(),
                t.getCreatedAt(), t.getUpdatedAt(), t.getAssignedAt(), t.getResolvedAt(), t.getClosedAt());
    }

    public static TicketHistoryResponse history(TicketHistory h) {
        return new TicketHistoryResponse(h.getId(), h.getActor().getId(), h.getActor().getFullName(),
                h.getFromStatus(), h.getToStatus(), h.getComment(), h.getCreatedAt());
    }

    public static NotificationResponse notification(Notification n) {
        return new NotificationResponse(n.getId(), n.getTicket() != null ? n.getTicket().getId() : null,
                n.getMessage(), n.isReadFlag(), n.getCreatedAt());
    }
}
