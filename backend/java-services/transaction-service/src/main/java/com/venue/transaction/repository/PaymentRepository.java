package com.venue.transaction.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.venue.transaction.entity.Payment;
import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Integer> {
    List<Payment> findByBookingid(Integer bookingid);
    List<Payment> findByUserid(Integer userid);

    @Query("SELECT p FROM Payment p WHERE p.bookingid IN (SELECT b.bookingid FROM Booking b WHERE b.userid = :userid)")
    List<Payment> findByUserIdQuery(@Param("userid") Integer userid);
}
