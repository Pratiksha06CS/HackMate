package com.hackmate.backend.controller;

import com.hackmate.backend.service.HackathonService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/hackathons")
@CrossOrigin(origins = "http://localhost:5173")
public class HackathonController {

    private final HackathonService hackathonService;

    public HackathonController(HackathonService hackathonService) {
        this.hackathonService = hackathonService;
    }

    @GetMapping
    public ResponseEntity<?> getHackathons(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String platform,
            @RequestParam(required = false) String mode,
            @RequestParam(required = false) Boolean free,
            @RequestParam(defaultValue = "50") Integer limit) {

        try {
            Map<String, Object> result =
                    hackathonService.getHackathons(
                            search, platform, mode, free, limit);

            return ResponseEntity.ok(result);

        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of(
                            "message", "Unable to fetch live hackathons.",
                            "error", e.getMessage()
                    ));
        }
    }
}