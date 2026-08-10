package com.venue.business.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.venue.business.entity.VenueType;

@Repository
public interface VenueTypeRepository extends JpaRepository<VenueType, Integer> {
}
