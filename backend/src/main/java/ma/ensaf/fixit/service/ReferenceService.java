package ma.ensaf.fixit.service;

import ma.ensaf.fixit.dto.request.BuildingRequest;
import ma.ensaf.fixit.dto.request.CategoryRequest;
import ma.ensaf.fixit.dto.request.RoomRequest;
import ma.ensaf.fixit.dto.response.BuildingResponse;
import ma.ensaf.fixit.dto.response.CategoryResponse;
import ma.ensaf.fixit.dto.response.RoomResponse;
import ma.ensaf.fixit.entity.Building;
import ma.ensaf.fixit.entity.Category;
import ma.ensaf.fixit.entity.Room;
import ma.ensaf.fixit.exception.ConflictException;
import ma.ensaf.fixit.exception.ResourceNotFoundException;
import ma.ensaf.fixit.mapper.EntityMapper;
import ma.ensaf.fixit.repository.BuildingRepository;
import ma.ensaf.fixit.repository.CategoryRepository;
import ma.ensaf.fixit.repository.RoomRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReferenceService {

    private final CategoryRepository categories;
    private final BuildingRepository buildings;
    private final RoomRepository rooms;

    public ReferenceService(CategoryRepository categories, BuildingRepository buildings, RoomRepository rooms) {
        this.categories = categories;
        this.buildings = buildings;
        this.rooms = rooms;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> categories() {
        return categories.findAllByOrderByNameAsc().stream().map(EntityMapper::category).toList();
    }

    @Transactional(readOnly = true)
    public List<BuildingResponse> buildings() {
        return buildings.findAllByOrderByNameAsc().stream().map(EntityMapper::building).toList();
    }

    @Transactional(readOnly = true)
    public List<RoomResponse> rooms(Long buildingId) {
        List<Room> list = buildingId == null
                ? rooms.findAllByOrderByBuildingNameAscNameAsc()
                : rooms.findByBuildingIdOrderByNameAsc(buildingId);
        return list.stream().map(EntityMapper::room).toList();
    }

    @Transactional
    public CategoryResponse createCategory(CategoryRequest req) {
        String name = req.name().trim();
        if (categories.existsByNameIgnoreCase(name)) throw new ConflictException("Cette catégorie existe déjà");
        Category c = new Category();
        c.setName(name);
        c.setDescription(req.description() == null || req.description().isBlank() ? null : req.description().trim());
        return EntityMapper.category(categories.save(c));
    }

    @Transactional
    public BuildingResponse createBuilding(BuildingRequest req) {
        String name = req.name().trim();
        if (buildings.existsByNameIgnoreCase(name)) throw new ConflictException("Ce bâtiment existe déjà");
        Building b = new Building();
        b.setName(name);
        return EntityMapper.building(buildings.save(b));
    }

    @Transactional
    public RoomResponse createRoom(RoomRequest req) {
        Building b = buildings.findById(req.buildingId())
                .orElseThrow(() -> new ResourceNotFoundException("Bâtiment introuvable"));
        String name = req.name().trim();
        if (rooms.existsByBuildingIdAndNameIgnoreCase(b.getId(), name)) {
            throw new ConflictException("Cette salle existe déjà dans ce bâtiment");
        }
        Room r = new Room();
        r.setName(name);
        r.setBuilding(b);
        return EntityMapper.room(rooms.save(r));
    }
}
