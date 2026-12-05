package ma.ensaf.fixit.repository;

import ma.ensaf.fixit.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RoomRepository extends JpaRepository<Room, Long> {
    List<Room> findByBuildingIdOrderByNameAsc(Long buildingId);

    List<Room> findAllByOrderByBuildingNameAscNameAsc();

    boolean existsByBuildingIdAndNameIgnoreCase(Long buildingId, String name);
}
