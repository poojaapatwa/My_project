package com.venue.business.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.venue.business.entity.ServiceDetails;
import java.util.List;

@Repository
public interface ServiceDetailsRepository extends JpaRepository<ServiceDetails, Integer> {
    List<ServiceDetails> findByProviderid(Integer providerid);
    List<ServiceDetails> findByUserid(Integer userid);
    List<ServiceDetails> findByBookingid(Integer bookingid);
}
