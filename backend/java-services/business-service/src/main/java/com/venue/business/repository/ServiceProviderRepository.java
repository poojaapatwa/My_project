package com.venue.business.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.venue.business.entity.ServiceProvider;
import java.util.List;

@Repository
public interface ServiceProviderRepository extends JpaRepository<ServiceProvider, Integer> {
    List<ServiceProvider> findByCityid(Integer cityid);
    List<ServiceProvider> findByUserid(Integer userid);
}
