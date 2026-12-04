package com.woodcraftpro.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/uploads")
public class FileUploadController {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp", "gif", "pdf");
    private static final long MAX_BYTES = 10L * 1024 * 1024; // 10MB

    @Value("${app.uploads.dir:./uploads}")
    private String uploadsDir;

    @PostMapping("/public")
    public ResponseEntity<?> uploadPublic(@RequestParam("file") MultipartFile file) {
        return handleUpload(file);
    }

    @PostMapping
    public ResponseEntity<?> uploadAdmin(@RequestParam("file") MultipartFile file) {
        return handleUpload(file);
    }

    @GetMapping("/{filename:.+}")
    public ResponseEntity<Resource> serveFile(@PathVariable String filename) {
        try {
            if (filename.contains("..") || filename.contains("/") || filename.contains("\\")) {
                return ResponseEntity.badRequest().build();
            }
            Path root = Paths.get(uploadsDir).toAbsolutePath().normalize();
            Path filePath = root.resolve(filename).normalize();
            if (!filePath.startsWith(root) || !Files.exists(filePath)) {
                return ResponseEntity.notFound().build();
            }
            Resource resource = new UrlResource(filePath.toUri());
            String contentType = Files.probeContentType(filePath);
            if (contentType == null) {
                contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
            }
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .cacheControl(CacheControl.maxAge(7, TimeUnit.DAYS))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                    .body(resource);
        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    private ResponseEntity<?> handleUpload(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "No file provided"));
        }
        if (file.getSize() > MAX_BYTES) {
            return ResponseEntity.badRequest().body(Map.of("message", "File exceeds maximum size of 10MB"));
        }
        String originalName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "upload.png";
        String ext = "";
        int dot = originalName.lastIndexOf('.');
        if (dot >= 0 && dot < originalName.length() - 1) {
            ext = originalName.substring(dot + 1).toLowerCase();
        }
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Only JPG, PNG, WEBP, GIF, and PDF files are allowed"));
        }

        try {
            Path root = Paths.get(uploadsDir).toAbsolutePath().normalize();
            Files.createDirectories(root);
            String storedName = UUID.randomUUID().toString().replace("-", "") + "." + ext;
            Path target = root.resolve(storedName);
            Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

            return ResponseEntity.ok(Map.of(
                    "url", "/api/uploads/" + storedName,
                    "fileName", originalName,
                    "storedName", storedName,
                    "size", file.getSize()
            ));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Failed to store file"));
        }
    }
}
