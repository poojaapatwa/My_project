package com.venue.business.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.venue.business.entity.ServiceProviderType;
import java.util.List;

@Repository
public interface ServiceProviderTypeRepository extends JpaRepository<ServiceProviderType, Integer> {
    List<ServiceProviderType> findByProviderid(Integer providerid);
}
