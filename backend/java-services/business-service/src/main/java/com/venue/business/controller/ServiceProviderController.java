package com.venue.business.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.venue.business.entity.ServiceDetails;
import com.venue.business.entity.ServiceProvider;
import com.venue.business.entity.ServiceProviderType;
import com.venue.business.entity.ServiceType;
import com.venue.business.service.ServiceProviderService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/service-providers")
public class ServiceProviderController {

    private final ServiceProviderService serviceProviderService;

    public ServiceProviderController(ServiceProviderService serviceProviderService) {
        this.serviceProviderService = serviceProviderService;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllServiceProviders() {
        return ResponseEntity.ok(serviceProviderService.getAllServiceProviders());
    }

    @GetMapping("/{providerid}")
    public ResponseEntity<Map<String, Object>> getServiceProviderById(@PathVariable Integer providerid) {
        return ResponseEntity.ok(serviceProviderService.getServiceProviderById(providerid));
    }

    @GetMapping("/user/{userid}/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardByUserId(@PathVariable Integer userid) {
        return ResponseEntity.ok(serviceProviderService.getDashboardByUserId(userid));
    }

    @PostMapping
    public ResponseEntity<ServiceProvider> createServiceProvider(@RequestBody ServiceProvider serviceProvider) {
        return ResponseEntity.ok(serviceProviderService.createServiceProvider(serviceProvider));
    }

    @PutMapping("/{providerid}")
    public ResponseEntity<ServiceProvider> updateServiceProvider(
            @PathVariable Integer providerid,
            @RequestBody ServiceProvider serviceProvider) {
        return ResponseEntity.ok(serviceProviderService.updateServiceProvider(providerid, serviceProvider));
    }

    @DeleteMapping("/{providerid}")
    public ResponseEntity<Void> deleteServiceProvider(@PathVariable Integer providerid) {
        serviceProviderService.deleteServiceProvider(providerid);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{providerid}/services")
    public ResponseEntity<List<Map<String, Object>>> getProviderServices(@PathVariable Integer providerid) {
        return ResponseEntity.ok(serviceProviderService.getProviderServices(providerid));
    }

    @PostMapping("/services")
    public ResponseEntity<ServiceProviderType> addProviderService(@RequestBody ServiceProviderType providerType) {
        return ResponseEntity.ok(serviceProviderService.addProviderService(providerType));
    }

    @PutMapping("/services/{serviceprovidertypeid}")
    public ResponseEntity<ServiceProviderType> updateProviderService(
            @PathVariable Integer serviceprovidertypeid,
            @RequestBody ServiceProviderType providerType) {
        return ResponseEntity.ok(serviceProviderService.updateProviderService(serviceprovidertypeid, providerType));
    }

    @DeleteMapping("/services/{serviceprovidertypeid}")
    public ResponseEntity<Void> deleteProviderService(@PathVariable Integer serviceprovidertypeid) {
        serviceProviderService.deleteProviderService(serviceprovidertypeid);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/service-types")
    public ResponseEntity<List<ServiceType>> getServiceTypes() {
        return ResponseEntity.ok(serviceProviderService.getServiceTypes());
    }

    @GetMapping("/{providerid}/requests")
    public ResponseEntity<List<Map<String, Object>>> getProviderRequests(@PathVariable Integer providerid) {
        return ResponseEntity.ok(serviceProviderService.getProviderRequests(providerid));
    }

    @PostMapping("/requests")
    public ResponseEntity<ServiceDetails> assignServiceToBooking(@RequestBody ServiceDetails serviceDetails) {
        return ResponseEntity.ok(serviceProviderService.assignServiceToBooking(serviceDetails));
    }

    @PutMapping("/requests/{servicedetailsid}/status")
    public ResponseEntity<ServiceDetails> updateRequestStatus(
            @PathVariable Integer servicedetailsid,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(serviceProviderService.updateRequestStatus(
                servicedetailsid,
                body.getOrDefault("requeststatus", "pending")));
    }
}
