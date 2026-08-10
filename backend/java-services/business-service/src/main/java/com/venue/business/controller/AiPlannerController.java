package com.venue.business.controller;

import com.venue.business.service.AiPlannerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiPlannerController {

    private final AiPlannerService aiPlannerService;

    public AiPlannerController(AiPlannerService aiPlannerService) {
        this.aiPlannerService = aiPlannerService;
    }

    @PostMapping("/event-plan")
    public ResponseEntity<Map<String, Object>> createEventPlan(@RequestBody Map<String, Object> request) {
        return ResponseEntity.ok(aiPlannerService.createEventPlan(request));
    }
}
