package ma.ensaf.fixit.service;

import ma.ensaf.fixit.dto.request.LoginRequest;
import ma.ensaf.fixit.dto.request.RegisterRequest;
import ma.ensaf.fixit.dto.response.AuthResponse;
import ma.ensaf.fixit.dto.response.UserResponse;
import ma.ensaf.fixit.entity.ProfileType;
import ma.ensaf.fixit.entity.Role;
import ma.ensaf.fixit.entity.User;
import ma.ensaf.fixit.exception.ConflictException;
import ma.ensaf.fixit.exception.ForbiddenException;
import ma.ensaf.fixit.exception.ResourceNotFoundException;
import ma.ensaf.fixit.mapper.EntityMapper;
import ma.ensaf.fixit.repository.UserRepository;
import ma.ensaf.fixit.security.JwtService;
import ma.ensaf.fixit.security.SecurityUtils;
import ma.ensaf.fixit.security.UserPrincipal;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(AuthenticationManager authenticationManager, UserRepository userRepository,
                       PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        Authentication auth;
        try {
            auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.email().trim(), request.password()));
        } catch (DisabledException e) {
            throw new ForbiddenException("Ce compte est désactivé. Contactez l'administrateur.");
        }
        UserPrincipal principal = (UserPrincipal) auth.getPrincipal();
        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable"));
        return new AuthResponse(jwtService.generateToken(principal), EntityMapper.user(user));
    }

    /** L'inscription publique crée toujours un compte de rôle STUDENT (demandeur). */
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Cet email est déjà utilisé");
        }
        User user = new User();
        user.setFullName(request.fullName().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(Role.STUDENT);
        user.setProfileType(request.profileType() == ProfileType.TEACHER ? ProfileType.TEACHER : ProfileType.STUDENT);
        user.setPhone(request.phone() == null || request.phone().isBlank() ? null : request.phone().trim());
        user.setActive(true);
        userRepository.save(user);
        return new AuthResponse(jwtService.generateToken(new UserPrincipal(user)), EntityMapper.user(user));
    }

    @Transactional(readOnly = true)
    public UserResponse me() {
        Long id = SecurityUtils.currentPrincipal().getId();
        return userRepository.findById(id).map(EntityMapper::user)
                .orElseThrow(() -> new ResourceNotFoundException("Utilisateur introuvable"));
    }
}
