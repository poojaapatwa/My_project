package com.venue.business.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.venue.business.entity.City;
import com.venue.business.entity.State;
import com.venue.business.entity.VenueType;
import com.venue.business.entity.TimeSlot;
import com.venue.business.service.MasterDataService;

import java.util.List;

@RestController
@RequestMapping("/api")
public class MasterDataController {

    private final MasterDataService masterDataService;

    public MasterDataController(MasterDataService masterDataService) {
        this.masterDataService = masterDataService;
    }

    @GetMapping({"/cities", "/master/cities"})
    public ResponseEntity<List<City>> getCities() {
        return ResponseEntity.ok(masterDataService.getAllCities());
    }

    @GetMapping({"/states", "/master/states"})
    public ResponseEntity<List<State>> getStates() {
        return ResponseEntity.ok(masterDataService.getAllStates());
    }

    @GetMapping({"/venuetypes", "/master/venue-types"})
    public ResponseEntity<List<VenueType>> getVenueTypes() {
        return ResponseEntity.ok(masterDataService.getAllVenueTypes());
    }

    @GetMapping({"/timeslots/venue/{venueId}", "/master/timeslots/venue/{venueId}"})
    public ResponseEntity<List<TimeSlot>> getTimeSlotsByVenue(@PathVariable Integer venueId) {
        return ResponseEntity.ok(masterDataService.getTimeSlotsByVenue(venueId));
    }
}
