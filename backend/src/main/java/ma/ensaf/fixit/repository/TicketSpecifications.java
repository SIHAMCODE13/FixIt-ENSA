package ma.ensaf.fixit.repository;

import jakarta.persistence.criteria.Predicate;
import ma.ensaf.fixit.entity.Priority;
import ma.ensaf.fixit.entity.Role;
import ma.ensaf.fixit.entity.Ticket;
import ma.ensaf.fixit.entity.TicketStatus;
import org.springframework.data.jpa.domain.Specification;

import java.util.ArrayList;
import java.util.List;

public final class TicketSpecifications {

    private TicketSpecifications() {
    }

    /** Restreint les tickets visibles selon le rôle de l'utilisateur connecté. */
    public static Specification<Ticket> visibleTo(Long userId, Role role) {
        return (root, query, cb) -> switch (role) {
            case ADMIN -> cb.conjunction();
            case TECHNICIAN -> cb.equal(root.get("assignedTo").get("id"), userId);
            case STUDENT -> cb.equal(root.get("reporter").get("id"), userId);
        };
    }

    public static Specification<Ticket> filters(String q, TicketStatus status, Long categoryId,
                                                Long buildingId, Priority priority) {
        return (root, query, cb) -> {
            List<Predicate> ps = new ArrayList<>();
            if (q != null && !q.isBlank()) {
                String term = q.trim();
                String escaped = term.toLowerCase().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
                String like = "%" + escaped + "%";
                List<Predicate> or = new ArrayList<>();
                or.add(cb.like(cb.lower(root.get("title")), like, '\\'));
                or.add(cb.like(cb.lower(root.get("description")), like, '\\'));
                if (term.matches("\\d{1,18}")) {
                    or.add(cb.equal(root.get("id"), Long.parseLong(term)));
                }
                ps.add(cb.or(or.toArray(new Predicate[0])));
            }
            if (status != null) ps.add(cb.equal(root.get("status"), status));
            if (priority != null) ps.add(cb.equal(root.get("priority"), priority));
            if (categoryId != null) ps.add(cb.equal(root.get("category").get("id"), categoryId));
            if (buildingId != null) ps.add(cb.equal(root.get("building").get("id"), buildingId));
            return cb.and(ps.toArray(new Predicate[0]));
        };
    }
}
