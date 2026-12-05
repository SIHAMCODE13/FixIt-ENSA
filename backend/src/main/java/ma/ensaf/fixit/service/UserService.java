package ma.ensaf.fixit.service;

import jakarta.persistence.criteria.Predicate;
import ma.ensaf.fixit.dto.request.UserCreateRequest;
import ma.ensaf.fixit.dto.request.UserUpdateRequest;
import ma.ensaf.fixit.dto.response.PageResponse;
import ma.ensaf.fixit.dto.response.UserResponse;
import ma.ensaf.fixit.entity.Role;
import ma.ensaf.fixit.entity.User;
import ma.ensaf.fixit.exception.BadRequestException;
import ma.ensaf.fixit.exception.ConflictException;
import ma.ensaf.fixit.exception.ResourceNotFoundException;
import ma.ensaf.fixit.mapper.EntityMapper;
import ma.ensaf.fixit.repository.UserRepository;
import ma.ensaf.fixit.security.SecurityUtils;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public PageResponse<UserResponse> search(String q, Role role, int page, int size) {
        Specification<User> spec = (root, query, cb) -> {
            List<Predicate> ps = new ArrayList<>();
            if (q != null && !q.isBlank()) {
                String like = "%" + q.trim().toLowerCase().replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%";
                ps.add(cb.or(cb.like(cb.lower(root.get("fullName")), like, '\\'),
                        cb.like(cb.lower(root.get("email")), like, '\\')));
            }
            if (role != null) ps.add(cb.equal(root.get("role"), role));
            return cb.and(ps.toArray(new Predicate[0]));
        };
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.ASC, "fullName"));
        return PageResponse.of(userRepository.findAll(spec, pageable).map(EntityMapper::user));
    }

    @Transactional(readOnly = true)
    public List<UserResponse> technicians() {
        return userRepository.findByRoleAndActiveTrueOrderByFullNameAsc(Role.TECHNICIAN).stream()
                .map(EntityMapper::user).toList();
    }

    @Transactional
    public UserResponse create(UserCreateRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Cet email est déjà utilisé");
        }
        User u = new User();
        u.setFullName(req.fullName().trim());
        u.setEmail(email);
        u.setPassword(passwordEncoder.encode(req.password()));
        u.setRole(req.role());
        u.setProfileType(req.profileType());
        u.setPhone(blankToNull(req.phone()));
        u.setActive(true);
        return EntityMapper.user(userRepository.save(u));
    }

    @Transactional
    public UserResponse update(Long id, UserUpdateRequest req) {
        User u = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable"));
        if (u.getId().equals(SecurityUtils.currentPrincipal().getId())
                && (!req.active() || req.role() != Role.ADMIN)) {
            throw new BadRequestException("Vous ne pouvez pas désactiver ou rétrograder votre propre compte");
        }
        u.setFullName(req.fullName().trim());
        u.setRole(req.role());
        u.setProfileType(req.profileType());
        u.setPhone(blankToNull(req.phone()));
        u.setActive(req.active());
        if (req.password() != null && !req.password().isBlank()) {
            if (req.password().length() < 6) {
                throw new BadRequestException("Le mot de passe doit contenir au moins 6 caractères");
            }
            u.setPassword(passwordEncoder.encode(req.password()));
        }
        return EntityMapper.user(u);
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
