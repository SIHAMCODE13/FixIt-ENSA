package ma.ensaf.fixit.service;

import ma.ensaf.fixit.dto.response.DashboardResponse;
import ma.ensaf.fixit.dto.response.DashboardResponse.MonthPoint;
import ma.ensaf.fixit.dto.response.DashboardResponse.TechnicianLoad;
import ma.ensaf.fixit.entity.Priority;
import ma.ensaf.fixit.entity.Role;
import ma.ensaf.fixit.entity.Ticket;
import ma.ensaf.fixit.entity.TicketStatus;
import ma.ensaf.fixit.repository.TicketRepository;
import ma.ensaf.fixit.repository.TicketSpecifications;
import ma.ensaf.fixit.security.SecurityUtils;
import ma.ensaf.fixit.security.UserPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.YearMonth;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final TicketRepository ticketRepository;

    public DashboardService(TicketRepository ticketRepository) {
        this.ticketRepository = ticketRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse stats() {
        UserPrincipal me = SecurityUtils.currentPrincipal();
        List<Ticket> tickets = ticketRepository.findAll(TicketSpecifications.visibleTo(me.getId(), me.getRole()));

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (TicketStatus s : TicketStatus.values()) {
            byStatus.put(s.name(), tickets.stream().filter(t -> t.getStatus() == s).count());
        }
        Map<String, Long> byPriority = new LinkedHashMap<>();
        for (Priority p : Priority.values()) {
            byPriority.put(p.name(), tickets.stream().filter(t -> t.getPriority() == p).count());
        }

        long closed = byStatus.get("CLOSED");
        long total = tickets.size();

        OptionalDouble avgMinutes = tickets.stream()
                .filter(t -> t.getResolvedAt() != null)
                .mapToLong(t -> Duration.between(t.getCreatedAt(), t.getResolvedAt()).toMinutes())
                .average();
        Double avgHours = avgMinutes.isPresent() ? Math.round(avgMinutes.getAsDouble() / 6.0) / 10.0 : null;

        List<TechnicianLoad> load = new ArrayList<>();
        if (me.getRole() == Role.ADMIN) {
            Map<Long, List<Ticket>> active = tickets.stream()
                    .filter(t -> t.getAssignedTo() != null
                            && (t.getStatus() == TicketStatus.ASSIGNED || t.getStatus() == TicketStatus.IN_PROGRESS))
                    .collect(Collectors.groupingBy(t -> t.getAssignedTo().getId()));
            active.forEach((id, list) -> load.add(
                    new TechnicianLoad(id, list.get(0).getAssignedTo().getFullName(), list.size())));
            load.sort(Comparator.comparingLong(TechnicianLoad::activeTickets).reversed());
        }

        return new DashboardResponse(
                total,
                total - closed,
                byStatus.get("NEW"),
                byStatus.get("IN_PROGRESS"),
                byStatus.get("RESOLVED"),
                closed,
                avgHours,
                byStatus, byPriority,
                topCounts(tickets, t -> t.getCategory().getName(), 8),
                topCounts(tickets, t -> t.getBuilding().getName(), 8),
                monthly(tickets),
                load);
    }

    private Map<String, Long> topCounts(List<Ticket> tickets, Function<Ticket, String> key, int limit) {
        Map<String, Long> counts = tickets.stream().collect(Collectors.groupingBy(key, Collectors.counting()));
        Map<String, Long> sorted = new LinkedHashMap<>();
        counts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
                .limit(limit)
                .forEach(e -> sorted.put(e.getKey(), e.getValue()));
        return sorted;
    }

    private List<MonthPoint> monthly(List<Ticket> tickets) {
        YearMonth now = YearMonth.now();
        List<MonthPoint> points = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = now.minusMonths(i);
            long created = tickets.stream().filter(t -> YearMonth.from(t.getCreatedAt()).equals(ym)).count();
            long closed = tickets.stream()
                    .filter(t -> t.getClosedAt() != null && YearMonth.from(t.getClosedAt()).equals(ym)).count();
            points.add(new MonthPoint(ym.toString(), created, closed));
        }
        return points;
    }
}
