package ma.ensaf.fixit.service;

import jakarta.annotation.PostConstruct;
import ma.ensaf.fixit.exception.BadRequestException;
import ma.ensaf.fixit.exception.ResourceNotFoundException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;

@Service
public class FileStorageService {

    private static final Map<String, String> EXT_BY_TYPE = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp",
            "image/gif", "gif");
    private static final Map<String, String> TYPE_BY_EXT = Map.of(
            "jpg", "image/jpeg",
            "png", "image/png",
            "webp", "image/webp",
            "gif", "image/gif");
    private static final Pattern SAFE_NAME = Pattern.compile("^[a-f0-9\\-]{36}\\.(jpg|png|webp|gif)$");

    private final Path root;

    public FileStorageService(@Value("${app.upload-dir}") String uploadDir) {
        this.root = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @PostConstruct
    void init() throws IOException {
        Files.createDirectories(root);
    }

    /** Enregistre l'image et retourne le nom de fichier généré (jamais le nom d'origine). */
    public String store(MultipartFile file) {
        String ext = EXT_BY_TYPE.get(file.getContentType() == null ? "" : file.getContentType().toLowerCase());
        if (ext == null) {
            throw new BadRequestException("Format de photo non supporté (JPEG, PNG, WEBP ou GIF uniquement)");
        }
        if (!looksLikeImage(file)) {
            throw new BadRequestException("Le fichier envoyé n'est pas une image valide");
        }
        String filename = UUID.randomUUID() + "." + ext;
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, root.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new IllegalStateException("Impossible d'enregistrer la photo", e);
        }
        return filename;
    }

    public Resource load(String filename) {
        if (filename == null || !SAFE_NAME.matcher(filename).matches()) {
            throw new ResourceNotFoundException("Fichier introuvable");
        }
        try {
            Path file = root.resolve(filename).normalize();
            if (!file.startsWith(root) || !Files.isReadable(file)) {
                throw new ResourceNotFoundException("Fichier introuvable");
            }
            return new UrlResource(file.toUri());
        } catch (IOException e) {
            throw new ResourceNotFoundException("Fichier introuvable");
        }
    }

    public String contentTypeOf(String filename) {
        String ext = filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
        return TYPE_BY_EXT.getOrDefault(ext, "application/octet-stream");
    }

    /** Contrôle des premiers octets (signature) pour ne pas se fier uniquement au Content-Type déclaré. */
    private boolean looksLikeImage(MultipartFile file) {
        try (InputStream in = file.getInputStream()) {
            byte[] h = in.readNBytes(12);
            if (h.length < 4) return false;
            boolean jpeg = (h[0] & 0xFF) == 0xFF && (h[1] & 0xFF) == 0xD8;
            boolean png = (h[0] & 0xFF) == 0x89 && h[1] == 'P' && h[2] == 'N' && h[3] == 'G';
            boolean gif = h[0] == 'G' && h[1] == 'I' && h[2] == 'F';
            boolean webp = h.length >= 12 && h[0] == 'R' && h[1] == 'I' && h[2] == 'F' && h[3] == 'F'
                    && h[8] == 'W' && h[9] == 'E' && h[10] == 'B' && h[11] == 'P';
            return jpeg || png || gif || webp;
        } catch (IOException e) {
            return false;
        }
    }
}
