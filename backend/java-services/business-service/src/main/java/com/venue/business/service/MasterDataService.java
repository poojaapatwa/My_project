package com.venue.business.service;

import org.springframework.stereotype.Service;
import com.venue.business.entity.City;
import com.venue.business.entity.State;
import com.venue.business.entity.VenueType;
import com.venue.business.entity.TimeSlot;
import com.venue.business.repository.CityRepository;
import com.venue.business.repository.StateRepository;
import com.venue.business.repository.VenueTypeRepository;
import com.venue.business.repository.TimeSlotRepository;

import java.util.List;

@Service
public class MasterDataService {

    private final CityRepository cityRepository;
    private final StateRepository stateRepository;
    private final VenueTypeRepository venueTypeRepository;
    private final TimeSlotRepository timeSlotRepository;

    public MasterDataService(CityRepository cityRepository, StateRepository stateRepository,
                             VenueTypeRepository venueTypeRepository, TimeSlotRepository timeSlotRepository) {
        this.cityRepository = cityRepository;
        this.stateRepository = stateRepository;
        this.venueTypeRepository = venueTypeRepository;
        this.timeSlotRepository = timeSlotRepository;
    }

    public List<City> getAllCities() {
        return cityRepository.findAll();
    }

    public List<State> getAllStates() {
        return stateRepository.findAll();
    }

    public List<VenueType> getAllVenueTypes() {
        return venueTypeRepository.findAll();
    }

    public List<TimeSlot> getTimeSlotsByVenue(Integer venueId) {
        return timeSlotRepository.findByVenueid(venueId);
    }
}
