package com.lostfound.lostfound.service;

import com.lostfound.lostfound.dto.ItemReportDto;
import com.lostfound.lostfound.model.*;
import com.lostfound.lostfound.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Optional;

@Service
public class ItemService {

    private final ItemRepository itemRepository;
    private final PrivateClueRepository privateClueRepository;
    private final ItemPhotoRepository itemPhotoRepository;
    private final FileStorageService fileStorageService;
    private final AuditService auditService;
    private final EmailNotificationService emailNotificationService;

    public ItemService(ItemRepository itemRepository,
                       PrivateClueRepository privateClueRepository,
                       ItemPhotoRepository itemPhotoRepository,
                       FileStorageService fileStorageService,
                       AuditService auditService,
                       EmailNotificationService emailNotificationService) {
        this.itemRepository = itemRepository;
        this.privateClueRepository = privateClueRepository;
        this.itemPhotoRepository = itemPhotoRepository;
        this.fileStorageService = fileStorageService;
        this.auditService = auditService;
        this.emailNotificationService = emailNotificationService;
    }

    @Transactional
    public Item reportItem(ItemReportDto dto, List<MultipartFile> photos, User reporter) {
        if (reporter == null) {
            throw new IllegalArgumentException("Reporter user must be authenticated.");
        }

        Item item = new Item();
        item.setItemName(dto.getItemName().trim());
        item.setCategory(dto.getCategory().trim());
        item.setColor(dto.getColor() != null ? dto.getColor().trim() : null);
        item.setLocation(dto.getLocation().trim());
        item.setItemDate(dto.getItemDate());
        item.setDescription(dto.getDescription() != null ? dto.getDescription().trim() : null);
        item.setType(dto.getType());
        item.setStatus(ItemStatus.AVAILABLE);
        item.setReporter(reporter);
        item.setFounderId(reporter.getFounderId());

        Item savedItem = itemRepository.save(item);

        // Upload photos if provided
        if (photos != null && !photos.isEmpty()) {
            for (MultipartFile photoFile : photos) {
                if (!photoFile.isEmpty()) {
                    String fileUrl = fileStorageService.storeFile(photoFile, "items");
                    ItemPhoto photo = new ItemPhoto(savedItem, photoFile.getOriginalFilename(), fileUrl, photoFile.getSize(), photoFile.getContentType());
                    itemPhotoRepository.save(photo);
                    savedItem.addPhoto(photo);
                }
            }
        }

        // If the item is FOUND and private identifying clue was entered by finder:
        if (dto.getType() == ItemType.FOUND && dto.getPrivateClue() != null && !dto.getPrivateClue().trim().isEmpty()) {
            PrivateClue clue = new PrivateClue(savedItem, dto.getPrivateClue().trim());
            privateClueRepository.save(clue);
            savedItem.addPrivateClue(clue);
        }

        auditService.log(reporter.getId(), reporter.getEmail(), reporter.getRole(), "ITEM_REGISTERED", savedItem.getId(), null, "Type: " + dto.getType() + ", FounderID: " + reporter.getFounderId());

        // Notify the reporter
        emailNotificationService.sendEmail(
                reporter.getEmail(),
                "Item Report Confirmation: " + savedItem.getItemName(),
                "Hello " + reporter.getName() + ",\n\nYour " + savedItem.getType() + " item report ('" + savedItem.getItemName() + "') has been published.\nFounder ID: " + reporter.getFounderId() + "\nStatus: " + savedItem.getStatus()
        );

        // If a FOUND item was reported, notify users who reported a LOST item in the same category
        if (dto.getType() == ItemType.FOUND) {
            List<Item> matchingLostItems = itemRepository.searchItems(ItemType.LOST, savedItem.getCategory(), ItemStatus.AVAILABLE, null);
            for (Item lostItem : matchingLostItems) {
                if (lostItem.getReporter() != null && !lostItem.getReporter().getId().equals(reporter.getId())) {
                    emailNotificationService.sendEmail(
                            lostItem.getReporter().getEmail(),
                            "Possible Match Found: " + savedItem.getItemName(),
                            "Hello " + lostItem.getReporter().getName() + ",\n\nA new FOUND item matching your lost item category ('" + savedItem.getCategory() + "') was just reported:\n" +
                                    "Item: " + savedItem.getItemName() + "\nLocation: " + savedItem.getLocation() + "\nFounder ID: " + savedItem.getFounderId() +
                                    "\n\nPlease log in to FindIt to review and submit an ownership claim if this is yours."
                    );
                }
            }
        }

        return savedItem;
    }

    @Transactional(readOnly = true)
    public List<Item> searchItems(ItemType type, String category, ItemStatus status, String keyword) {
        String trimmedCategory = (category != null && !category.trim().isEmpty()) ? category.trim() : null;
        String trimmedKeyword = (keyword != null && !keyword.trim().isEmpty()) ? keyword.trim() : null;
        return itemRepository.searchItems(type, trimmedCategory, status, trimmedKeyword);
    }

    @Transactional(readOnly = true)
    public List<Item> getAllItems() {
        return itemRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Item> getRecentItems() {
        return itemRepository.findTop6ByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public Optional<Item> getItemById(Long id) {
        return itemRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public List<Item> getItemsByReporter(User reporter) {
        return itemRepository.findByReporterOrderByCreatedAtDesc(reporter);
    }

    @Transactional(readOnly = true)
    public List<Item> getItemsByFounderId(String founderId) {
        return itemRepository.findByFounderIdOrderByCreatedAtDesc(founderId);
    }

    @Transactional
    public Item markItemAsReturned(Long itemId, User admin) {
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Item with ID " + itemId + " not found."));
        item.setStatus(ItemStatus.RETURNED);
        Item updated = itemRepository.save(item);
        auditService.log(admin.getId(), admin.getEmail(), admin.getRole(), "ITEM_MARKED_RETURNED", itemId, null, "Item marked returned by Admin");
        return updated;
    }

    @Transactional(readOnly = true)
    public List<PrivateClue> getPrivateCluesForItem(Long itemId) {
        return privateClueRepository.findByItemId(itemId);
    }

    @Transactional(readOnly = true)
    public long countByType(ItemType type) {
        return itemRepository.countByType(type);
    }

    @Transactional(readOnly = true)
    public long countByStatus(ItemStatus status) {
        return itemRepository.countByStatus(status);
    }

    @Transactional(readOnly = true)
    public long countTotalItems() {
        return itemRepository.count();
    }
}
