package com.lostfound.lostfound.controller;

import com.lostfound.lostfound.dto.ItemReportDto;
import com.lostfound.lostfound.model.*;
import com.lostfound.lostfound.service.ItemService;
import com.lostfound.lostfound.service.UserService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/items")
public class ItemController {

    private final ItemService itemService;
    private final UserService userService;

    public ItemController(ItemService itemService, UserService userService) {
        this.itemService = itemService;
        this.userService = userService;
    }

    @GetMapping
    public ResponseEntity<List<Item>> browseItems(
            @RequestParam(name = "type", required = false) ItemType type,
            @RequestParam(name = "category", required = false) String category,
            @RequestParam(name = "status", required = false) ItemStatus status,
            @RequestParam(name = "keyword", required = false) String keyword) {
        return ResponseEntity.ok(itemService.searchItems(type, category, status, keyword));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getItemDetails(@PathVariable("id") Long id, Authentication authentication) {
        Optional<Item> itemOpt = itemService.getItemById(id);
        if (itemOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Item item = itemOpt.get();
        Map<String, Object> response = new HashMap<>();
        response.put("item", item);

        // Security: Private clues are ONLY visible to the Founder of this item or Admin!
        boolean canViewPrivateClues = false;
        if (authentication != null && authentication.isAuthenticated()) {
            Optional<User> userOpt = userService.findByEmail(authentication.getName());
            if (userOpt.isPresent()) {
                User u = userOpt.get();
                if ("ROLE_ADMIN".equals(u.getRole()) || (item.getReporter() != null && item.getReporter().getId().equals(u.getId()))) {
                    canViewPrivateClues = true;
                }
            }
        }

        if (canViewPrivateClues) {
            response.put("privateClues", itemService.getPrivateCluesForItem(id));
        } else {
            response.put("privateClues", Collections.emptyList());
            response.put("hasPrivateClue", !itemService.getPrivateCluesForItem(id).isEmpty());
        }

        return ResponseEntity.ok(response);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> reportItem(
            @RequestParam("itemName") String itemName,
            @RequestParam("category") String category,
            @RequestParam(value = "color", required = false) String color,
            @RequestParam("location") String location,
            @RequestParam("itemDate") String itemDateStr,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam("type") String typeStr,
            @RequestParam(value = "privateClue", required = false) String privateClue,
            @RequestPart(value = "photos", required = false) List<MultipartFile> photos,
            Authentication authentication) {

        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body("Authentication required.");
        }

        User currentUser = userService.findByEmail(authentication.getName()).orElseThrow();

        try {
            ItemReportDto dto = new ItemReportDto();
            dto.setItemName(itemName);
            dto.setCategory(category);
            dto.setColor(color);
            dto.setLocation(location);
            dto.setItemDate(LocalDate.parse(itemDateStr));
            dto.setDescription(description);
            dto.setType(ItemType.valueOf(typeStr.toUpperCase()));
            dto.setPrivateClue(privateClue);

            Item saved = itemService.reportItem(dto, photos, currentUser);
            return ResponseEntity.ok(saved);
        } catch (IllegalArgumentException | java.time.format.DateTimeParseException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
