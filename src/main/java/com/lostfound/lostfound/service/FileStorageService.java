package com.lostfound.lostfound.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path uploadPath;

    public FileStorageService(@Value("${app.upload.dir:uploads}") String uploadDir) {
        this.uploadPath = Paths.get(uploadDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.uploadPath);
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload directory!", e);
        }
    }

    public String storeFile(MultipartFile file, String subFolder) {
        validateSubFolder(subFolder);
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Cannot store empty file.");
        }

        // Validate file extension
        String originalFilename = file.getOriginalFilename();
        String extension = "";
        if (originalFilename != null && originalFilename.contains(".")) {
            extension = originalFilename.substring(originalFilename.lastIndexOf(".")).toLowerCase();
        }

        if (!extension.matches("\\.(jpg|jpeg|png|webp|gif|bmp)")) {
            throw new IllegalArgumentException("Only image files (.jpg, .png, .webp, .jpeg) are supported.");
        }

        String safeFileName = UUID.randomUUID().toString() + extension;

        try {
            Path targetDir = this.uploadPath.resolve(subFolder);
            Files.createDirectories(targetDir);
            Path targetLocation = targetDir.resolve(safeFileName);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            return "/api/files/" + subFolder + "/" + safeFileName;
        } catch (IOException e) {
            throw new RuntimeException("Failed to store file: " + safeFileName, e);
        }
    }

    public File getFile(String subFolder, String fileName) {
        validateSubFolder(subFolder);
        if (fileName == null || !fileName.matches("(?i)[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\\.(?:jpg|jpeg|png|webp|gif|bmp)")) {
            throw new IllegalArgumentException("Invalid stored file name.");
        }

        Path folder = this.uploadPath.resolve(subFolder).normalize();
        Path filePath = folder.resolve(fileName).normalize();
        if (!filePath.startsWith(folder)) {
            throw new IllegalArgumentException("Invalid stored file path.");
        }
        File file = filePath.toFile();
        if (!Files.isRegularFile(filePath)) {
            throw new RuntimeException("File not found: " + fileName);
        }
        return file;
    }

    private void validateSubFolder(String subFolder) {
        if (!"items".equals(subFolder) && !"claims".equals(subFolder)) {
            throw new IllegalArgumentException("Invalid upload folder.");
        }
    }
}
