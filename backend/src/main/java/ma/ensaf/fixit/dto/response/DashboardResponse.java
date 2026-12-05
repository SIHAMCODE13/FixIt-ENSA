package ma.ensaf.fixit.dto.response;

import java.util.List;
import java.util.Map;

public record DashboardResponse(
        long total, long open, long unassigned, long inProgress, long awaitingValidation, long closed,
        Double avgResolutionHours,
        Map<String, Long> byStatus, Map<String, Long> byPriority,
        Map<String, Long> byCategory, Map<String, Long> byBuilding,
        List<MonthPoint> monthly, List<TechnicianLoad> technicianLoad) {

    public record MonthPoint(String month, long created, long closed) {
    }

    public record TechnicianLoad(Long technicianId, String technicianName, long activeTickets) {
    }
}
