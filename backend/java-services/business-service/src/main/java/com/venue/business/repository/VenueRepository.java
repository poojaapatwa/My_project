package com.venue.business.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.venue.business.entity.Venue;
import java.util.List;

@Repository
public interface VenueRepository extends JpaRepository<Venue, Integer> {
    List<Integer> findCityidByVenueid(Integer venueid);
    List<Venue> findByCityid(Integer cityid);
    List<Venue> findByVenuetypeid(Integer venuetypeid);
    List<Venue> findByUserid(Integer userid);
}
