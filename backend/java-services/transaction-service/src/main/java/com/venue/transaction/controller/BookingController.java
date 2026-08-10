package com.venue.transaction.controller;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.venue.transaction.entity.Booking;
import com.venue.transaction.service.BookingService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping({"", "/all"})
    public ResponseEntity<List<Map<String, Object>>> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    @GetMapping("/my-bookings")
    public ResponseEntity<List<Map<String, Object>>> getMyBookings(Authentication authentication) {
        String username = authentication != null ? authentication.getName() : null;
        if (username == null) {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null) {
                username = auth.getName();
            }
        }
        return ResponseEntity.ok(bookingService.getBookingsForAuthenticatedUser(username));
    }

    @GetMapping("/user/{userid}")
    public ResponseEntity<List<Map<String, Object>>> getBookingsByUser(@PathVariable Integer userid) {
        return ResponseEntity.ok(bookingService.getBookingsByUser(userid));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getBookingById(@PathVariable Integer id) {
        return ResponseEntity.ok(bookingService.getBookingById(id));
    }

    @PostMapping
    public ResponseEntity<Booking> createBooking(@RequestBody Booking booking, Authentication authentication) {
        String username = authentication != null ? authentication.getName() : null;
        return ResponseEntity.ok(bookingService.createBooking(booking, username));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<Booking> cancelBooking(@PathVariable Integer id, Authentication authentication) {
        return ResponseEntity.ok(bookingService.cancelBooking(id, authentication != null ? authentication.getName() : null));
    }
}
