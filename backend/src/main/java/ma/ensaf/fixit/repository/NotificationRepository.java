package ma.ensaf.fixit.repository;

import ma.ensaf.fixit.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findTop30ByUserIdOrderByCreatedAtDescIdDesc(Long userId);

    long countByUserIdAndReadFlagFalse(Long userId);

    @Modifying(clearAutomatically = true)
    @Query("update Notification n set n.readFlag = true where n.user.id = :userId and n.readFlag = false")
    int markAllRead(@Param("userId") Long userId);
}
