package com.venue.business.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.venue.business.entity.State;

@Repository
public interface StateRepository extends JpaRepository<State, Integer> {
}
