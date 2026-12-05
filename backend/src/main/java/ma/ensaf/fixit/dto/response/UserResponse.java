package ma.ensaf.fixit.dto.response;

import ma.ensaf.fixit.entity.ProfileType;
import ma.ensaf.fixit.entity.Role;

import java.time.LocalDateTime;

public record UserResponse(Long id, String fullName, String email, Role role, ProfileType profileType,
                           String phone, boolean active, LocalDateTime createdAt) {
}
