package ma.ensaf.fixit.repository;

import ma.ensaf.fixit.entity.Building;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BuildingRepository extends JpaRepository<Building, Long> {
    boolean existsByNameIgnoreCase(String name);

    List<Building> findAllByOrderByNameAsc();
}
