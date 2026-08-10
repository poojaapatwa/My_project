package com.venue.transaction.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.client.RestTemplate;

import com.venue.transaction.entity.Booking;
import com.venue.transaction.repository.BookingRepository;

@ExtendWith(MockitoExtension.class)
public class BookingServiceTest {

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private RestTemplate restTemplate;

    @InjectMocks
    private BookingService bookingService;

    private Booking sampleBooking;

    @BeforeEach
    void setUp() {
        sampleBooking = new Booking();
        sampleBooking.setBookingid(100);
        sampleBooking.setUserid(1);
        sampleBooking.setVenueid(10);
        sampleBooking.setBookingstatus(true);
    }

    @Test
    void createBooking_Success() {
        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Booking created = bookingService.createBooking(sampleBooking);

        assertNotNull(created);
        assertTrue(created.getBookingstatus());
        verify(bookingRepository, times(1)).save(sampleBooking);
    }

    @Test
    void getBookingsByUser_ReturnsList() {
        when(bookingRepository.findByUserid(1)).thenReturn(List.of(sampleBooking));

        List<Map<String, Object>> results = bookingService.getBookingsByUser(1);

        assertNotNull(results);
        assertEquals(1, results.size());
        assertEquals(100, results.get(0).get("bookingid"));
    }

    @Test
    void cancelBooking_Success() {
        when(bookingRepository.findById(100)).thenReturn(Optional.of(sampleBooking));
        when(bookingRepository.save(any(Booking.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Booking cancelled = bookingService.cancelBooking(100);

        assertNotNull(cancelled);
        assertFalse(cancelled.getBookingstatus());
    }

    @Test
    void getBookingById_ThrowsException_WhenNotFound() {
        when(bookingRepository.findById(999)).thenReturn(Optional.empty());

        Exception ex = assertThrows(RuntimeException.class, () -> bookingService.getBookingById(999));
        assertTrue(ex.getMessage().contains("Booking not found"));
    }
}
