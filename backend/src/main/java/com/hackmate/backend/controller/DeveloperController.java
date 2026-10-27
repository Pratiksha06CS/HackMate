package com.hackmate.backend.controller;

import com.hackmate.backend.model.Profile;
import com.hackmate.backend.repository.ProfileRepository;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/developers")
public class DeveloperController {

private final ProfileRepository profileRepository;

public DeveloperController(ProfileRepository profileRepository) {
    this.profileRepository = profileRepository;
}

@GetMapping
public ResponseEntity<?> getDevelopers(
        @RequestParam(required = false) String search,
        Authentication authentication) {

    if (authentication == null
            || !authentication.isAuthenticated()
            || authentication.getName() == null) {

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Please log in to view developers."));
    }

    String loggedInEmail = authentication.getName();

    List<Profile> developers =
            profileRepository.findByEmailNot(loggedInEmail);

    if (search != null && !search.trim().isEmpty()) {
        String keyword = search.trim();

        developers = developers.stream()
                .filter(profile ->
                        contains(profile.getFullName(), keyword)
                        || contains(profile.getCollege(), keyword)
                        || contains(profile.getBranch(), keyword)
                        || containsList(profile.getSkills(), keyword)
                        || containsList(profile.getInterests(), keyword)
                        || contains(profile.getPreferredRole(), keyword))
                .toList();
    }

    List<Map<String, Object>> results = developers.stream()
            .map(profile -> {
                Map<String, Object> developer = new LinkedHashMap<>();

                developer.put("id", profile.getId());
                developer.put("fullName", profile.getFullName());
                developer.put("college", profile.getCollege());
                developer.put("branch", profile.getBranch());
                developer.put("skills", profile.getSkills());
                developer.put("experienceLevel", profile.getExperienceLevel());
                developer.put("interests", profile.getInterests());
                developer.put("preferredRole", profile.getPreferredRole());
                developer.put("availability", profile.getAvailability());
                developer.put("github", profile.getGithub());
                developer.put("portfolio", profile.getPortfolio());

                return developer;
            })
            .toList();

    return ResponseEntity.ok(results);
}

private boolean contains(String value, String keyword) {
    return value != null
            && value.toLowerCase().contains(keyword.toLowerCase());
}

private boolean containsList(List<String> values, String keyword) {
    return values != null
            && values.stream().anyMatch(value -> contains(value, keyword));
}


}
