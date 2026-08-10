package com.venue.transaction.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.venue.transaction.entity.Booking;
import java.util.List;
import java.time.LocalDate;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Integer> {
    List<Booking> findByUserid(Integer userid);
    List<Booking> findByVenueid(Integer venueid);
    boolean existsByVenueidAndSlotidAndBookingdateAndBookingstatusTrue(Integer venueid, Integer slotid, LocalDate bookingdate);
}
