package com.venue.transaction.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.venue.transaction.entity.Booking;
import com.venue.transaction.entity.Payment;
import com.venue.transaction.repository.BookingRepository;
import com.venue.transaction.repository.PaymentRepository;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.time.LocalDate;
import org.springframework.transaction.annotation.Transactional;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final RestTemplate restTemplate;

    @Value("${business.service.url:http://localhost:8082}")
    private String businessServiceUrl;

    @Value("${auth.service.url:http://localhost:8081}")
    private String authServiceUrl;

    public BookingService(BookingRepository bookingRepository, PaymentRepository paymentRepository, RestTemplate restTemplate) {
        this.bookingRepository = bookingRepository;
        this.paymentRepository = paymentRepository;
        this.restTemplate = restTemplate;
    }

    public List<Map<String, Object>> getAllBookings() {
        List<Booking> bookings = bookingRepository.findAll();
        return bookings.stream().map(this::enrichBooking).collect(Collectors.toList());
    }

    public List<Map<String, Object>> getBookingsByUser(Integer userid) {
        if (userid == null) {
            return Collections.emptyList();
        }
        List<Booking> bookings = bookingRepository.findByUserid(userid);
        return bookings.stream().map(this::enrichBooking).collect(Collectors.toList());
    }

    public List<Map<String, Object>> getBookingsForAuthenticatedUser(String username) {
        if (username == null || username.trim().isEmpty()) {
            return Collections.emptyList();
        }
        Integer userId = fetchUserIdByUsernameFromBusinessService(username);
        if (userId != null) {
            return getBookingsByUser(userId);
        }
        return Collections.emptyList();
    }

    public Map<String, Object> getBookingById(Integer id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found with id " + id));
        return enrichBooking(booking);
    }

    public Booking createBooking(Booking booking) {
        return createBooking(booking, null);
    }

    @Transactional
    public Booking createBooking(Booking booking, String username) {
        if (username == null || username.isBlank()) throw new SecurityException("Authentication is required");
        Integer resolvedUserId = fetchUserIdByUsernameFromBusinessService(username);
        if (resolvedUserId == null) throw new SecurityException("Authenticated user could not be resolved");
        if (booking.getVenueid() == null || booking.getSlotid() == null || booking.getBookingdate() == null) {
            throw new IllegalArgumentException("Venue, date, and time slot are required");
        }
        if (booking.getBookingdate().isBefore(LocalDate.now())) throw new IllegalArgumentException("Booking date cannot be in the past");
        if (bookingRepository.existsByVenueidAndSlotidAndBookingdateAndBookingstatusTrue(booking.getVenueid(), booking.getSlotid(), booking.getBookingdate())) {
            throw new IllegalStateException("This venue is already booked for the selected date and time slot");
        }
        // The authenticated identity, never a browser-supplied user id, owns the booking.
        booking.setUserid(resolvedUserId);
        booking.setBookingstatus(true);
        return bookingRepository.save(booking);
    }

    public Booking cancelBooking(Integer id, String username) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found with id " + id));
        Integer userId = fetchUserIdByUsernameFromBusinessService(username);
        if (userId == null || !userId.equals(booking.getUserid())) throw new SecurityException("You cannot cancel this booking");
        if (booking.getBookingdate() != null && booking.getBookingdate().isBefore(LocalDate.now())) throw new IllegalArgumentException("Past bookings cannot be cancelled");
        booking.setBookingstatus(false);
        return bookingRepository.save(booking);
    }

    /**
     * Retained for service-level compatibility with existing tests and callers.
     * HTTP cancellation always uses the authenticated overload above.
     */
    @Deprecated
    public Booking cancelBooking(Integer id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found with id " + id));
        booking.setBookingstatus(false);
        return bookingRepository.save(booking);
    }

    /**
     * Enriches booking data by requesting Venue information from business-service using RestTemplate.
     */
    private Map<String, Object> enrichBooking(Booking b) {
        Map<String, Object> map = new HashMap<>();
        map.put("bookingid", b.getBookingid());
        map.put("userid", b.getUserid());
        map.put("venueid", b.getVenueid());
        map.put("bookingdate", b.getBookingdate());
        map.put("bookingstatus", b.getBookingstatus());
        map.put("slotid", b.getSlotid());

        if (b.getVenueid() != null) {
            try {
                String venueUrl = businessServiceUrl + "/api/venues/" + b.getVenueid();
                @SuppressWarnings("unchecked")
                Map<String, Object> venue = restTemplate.getForObject(venueUrl, Map.class);
                if (venue != null) {
                    map.put("venue", venue);
                }
            } catch (Exception e) {
                System.err.println("Failed to fetch venue data from business-service: " + e.getMessage());
            }
        }

        // Include the actual totalamount paid for this booking from the payment record
        if (b.getBookingid() != null) {
            List<Payment> payments = paymentRepository.findByBookingid(b.getBookingid());
            if (payments != null && !payments.isEmpty()) {
                Payment payment = payments.get(0);
                map.put("totalamount", payment.getTotalamount());
                map.put("paymentid", payment.getPaymentid());
                map.put("paymentdate", payment.getPaymentdate());
            }
        }

        return map;
    }

    /**
     * Fetch user ID from business-service or auth-service using RestTemplate.
     */
    private Integer fetchUserIdByUsernameFromBusinessService(String username) {
        try {
            String userUrl = businessServiceUrl + "/api/users/username/" + username;
            @SuppressWarnings("unchecked")
            Map<String, Object> userMap = restTemplate.getForObject(userUrl, Map.class);
            if (userMap != null && userMap.containsKey("userid")) {
                return ((Number) userMap.get("userid")).intValue();
            }
        } catch (Exception e) {
            System.err.println("Failed to fetch user by username from business-service: " + e.getMessage());
        }
        return null;
    }
}
