package com.venue.business.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.venue.business.entity.Venue;
import com.venue.business.entity.City;
import com.venue.business.entity.State;
import com.venue.business.entity.Booking;
import com.venue.business.entity.Payment;
import com.venue.business.entity.Review;
import com.venue.business.entity.TimeSlot;
import com.venue.business.entity.ServiceDetails;
import com.venue.business.repository.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class VenueService {

    private final VenueRepository venueRepository;
    private final CityRepository cityRepository;
    private final StateRepository stateRepository;
    private final ReviewRepository reviewRepository;
    private final TimeSlotRepository timeSlotRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final ServiceDetailsRepository serviceDetailsRepository;

    public VenueService(VenueRepository venueRepository, 
                        CityRepository cityRepository, 
                        StateRepository stateRepository,
                        ReviewRepository reviewRepository,
                        TimeSlotRepository timeSlotRepository,
                        BookingRepository bookingRepository,
                        PaymentRepository paymentRepository,
                        ServiceDetailsRepository serviceDetailsRepository) {
        this.venueRepository = venueRepository;
        this.cityRepository = cityRepository;
        this.stateRepository = stateRepository;
        this.reviewRepository = reviewRepository;
        this.timeSlotRepository = timeSlotRepository;
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.serviceDetailsRepository = serviceDetailsRepository;
    }

    public List<Map<String, Object>> getAllVenues() {
        List<Venue> venues = venueRepository.findAll();
        List<City> cities = cityRepository.findAll();
        List<State> states = stateRepository.findAll();

        Map<Integer, City> cityById = cities.stream()
                .collect(Collectors.toMap(City::getCityid, c -> c, (a, b) -> a));

        Map<Integer, String> stateMap = states.stream()
                .collect(Collectors.toMap(State::getStateid, State::getStatename, (a, b) -> a));

        return venues.stream().map(v -> {
            Map<String, Object> map = new HashMap<>();
            map.put("venueid", v.getVenueid());
            map.put("venuetypeid", v.getVenuetypeid());
            map.put("userid", v.getUserid());
            map.put("cityid", v.getCityid());

            City c = cityById.get(v.getCityid());
            String cityName = c != null ? c.getCityname() : "Unknown";
            Integer stateId = c != null ? c.getStateid() : null;
            String stateName = stateId != null ? stateMap.getOrDefault(stateId, "Unknown State") : "Unknown State";

            map.put("cityName", cityName);
            map.put("stateid", stateId);
            map.put("stateName", stateName);
            map.put("venuename", v.getVenuename());
            map.put("address", v.getAddress());
            map.put("capacity", v.getCapacity());

            int sqFt = (v.getCapacity() != null && v.getCapacity() > 0) ? (v.getCapacity() * 15) : 3500;
            map.put("dimensions", sqFt + " sq. ft.");

            map.put("priceperday", v.getPriceperday());
            map.put("registrationnumber", v.getRegistrationnumber());
            map.put("gstno", v.getGstno());
            map.put("imageurl", v.getImageurl());
            return map;
        }).collect(Collectors.toList());
    }

    public Venue getVenueById(Integer id) {
        return venueRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Venue not found with id " + id));
    }

    public Venue createVenue(Venue venue) {
        return venueRepository.save(venue);
    }

    public Venue updateVenue(Integer id, Venue details) {
        Venue existing = getVenueById(id);
        existing.setVenuename(details.getVenuename());
        existing.setAddress(details.getAddress());
        existing.setCapacity(details.getCapacity());
        existing.setPriceperday(details.getPriceperday());
        existing.setCityid(details.getCityid());
        existing.setVenuetypeid(details.getVenuetypeid());
        existing.setRegistrationnumber(details.getRegistrationnumber());
        existing.setGstno(details.getGstno());
        existing.setImageurl(details.getImageurl());
        return venueRepository.save(existing);
    }

    @Transactional
    public void deleteVenue(Integer id) {
        // 1. Delete dependent payments & service details for bookings of this venue
        List<Booking> bookings = bookingRepository.findByVenueid(id);
        if (bookings != null && !bookings.isEmpty()) {
            for (Booking b : bookings) {
                if (b.getBookingid() != null) {
                    List<Payment> payments = paymentRepository.findByBookingid(b.getBookingid());
                    if (payments != null && !payments.isEmpty()) {
                        paymentRepository.deleteAll(payments);
                    }

                    List<ServiceDetails> serviceDetails = serviceDetailsRepository.findByBookingid(b.getBookingid());
                    if (serviceDetails != null && !serviceDetails.isEmpty()) {
                        serviceDetailsRepository.deleteAll(serviceDetails);
                    }
                }
            }
            // Delete bookings first (before deleting timeslots)
            bookingRepository.deleteAll(bookings);
        }

        // 2. Delete reviews for this venue
        List<Review> reviews = reviewRepository.findByVenueid(id);
        if (reviews != null && !reviews.isEmpty()) {
            reviewRepository.deleteAll(reviews);
        }

        // 3. Delete time slots for this venue (after bookings are deleted)
        List<TimeSlot> timeSlots = timeSlotRepository.findByVenueid(id);
        if (timeSlots != null && !timeSlots.isEmpty()) {
            timeSlotRepository.deleteAll(timeSlots);
        }

        // 4. Delete the venue
        if (venueRepository.existsById(id)) {
            venueRepository.deleteById(id);
        }
    }
}
