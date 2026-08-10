package com.venue.business.service;

import org.springframework.stereotype.Service;
import com.venue.business.entity.Booking;
import com.venue.business.entity.City;
import com.venue.business.entity.ServiceDetails;
import com.venue.business.entity.ServiceProvider;
import com.venue.business.entity.ServiceProviderType;
import com.venue.business.entity.ServiceType;
import com.venue.business.entity.User;
import com.venue.business.repository.BookingRepository;
import com.venue.business.repository.CityRepository;
import com.venue.business.repository.ServiceDetailsRepository;
import com.venue.business.repository.ServiceProviderRepository;
import com.venue.business.repository.ServiceProviderTypeRepository;
import com.venue.business.repository.ServiceTypeRepository;
import com.venue.business.repository.UserRepository;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ServiceProviderService {

    private final ServiceProviderRepository serviceProviderRepository;
    private final ServiceTypeRepository serviceTypeRepository;
    private final ServiceProviderTypeRepository serviceProviderTypeRepository;
    private final ServiceDetailsRepository serviceDetailsRepository;
    private final BookingRepository bookingRepository;
    private final CityRepository cityRepository;
    private final UserRepository userRepository;

    public ServiceProviderService(
            ServiceProviderRepository serviceProviderRepository,
            ServiceTypeRepository serviceTypeRepository,
            ServiceProviderTypeRepository serviceProviderTypeRepository,
            ServiceDetailsRepository serviceDetailsRepository,
            BookingRepository bookingRepository,
            CityRepository cityRepository,
            UserRepository userRepository) {
        this.serviceProviderRepository = serviceProviderRepository;
        this.serviceTypeRepository = serviceTypeRepository;
        this.serviceProviderTypeRepository = serviceProviderTypeRepository;
        this.serviceDetailsRepository = serviceDetailsRepository;
        this.bookingRepository = bookingRepository;
        this.cityRepository = cityRepository;
        this.userRepository = userRepository;
    }

    public List<Map<String, Object>> getAllServiceProviders() {
        return serviceProviderRepository.findAll().stream()
                .map(this::enrichProvider)
                .collect(Collectors.toList());
    }

    public Map<String, Object> getServiceProviderById(Integer providerid) {
        ServiceProvider provider = findProvider(providerid);
        return enrichProvider(provider);
    }

    public Map<String, Object> getDashboardByUserId(Integer userid) {
        ServiceProvider provider = serviceProviderRepository.findByUserid(userid).stream().findFirst()
                .orElseGet(() -> {
                    User user = userRepository.findById(userid).orElse(null);
                    ServiceProvider newProvider = new ServiceProvider();
                    newProvider.setUserid(userid);
                    String name = "Service Provider";
                    if (user != null) {
                        if (user.getFirstname() != null && !user.getFirstname().isBlank()) {
                            name = (user.getFirstname() + " " + (user.getLastname() != null ? user.getLastname() : "")).trim() + " Event Services";
                        } else if (user.getUsername() != null && !user.getUsername().isBlank()) {
                            name = user.getUsername() + " Event Services";
                        }
                    }
                    newProvider.setProvidername(name);
                    newProvider.setGstno("Not added");
                    newProvider.setCityid(1);
                    return serviceProviderRepository.save(newProvider);
                });

        Map<String, Object> dashboard = enrichProvider(provider);
        List<Map<String, Object>> services = getProviderServices(provider.getProviderid());
        List<Map<String, Object>> requests = getProviderRequests(provider.getProviderid());

        BigDecimal totalRevenue = serviceProviderTypeRepository.findByProviderid(provider.getProviderid()).stream()
                .map(ServiceProviderType::getCost)
                .filter(cost -> cost != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> stats = new HashMap<>();
        stats.put("activeServices", services.size());
        stats.put("bookingRequests", requests.size());
        stats.put("totalRevenue", totalRevenue);
        stats.put("rating", 4.8);

        dashboard.put("stats", stats);
        dashboard.put("services", services);
        dashboard.put("requests", requests);
        return dashboard;
    }

    public ServiceProvider createServiceProvider(ServiceProvider serviceProvider) {
        return serviceProviderRepository.save(serviceProvider);
    }

    public ServiceProvider updateServiceProvider(Integer providerid, ServiceProvider details) {
        ServiceProvider existing = null;
        if (providerid != null) {
            existing = serviceProviderRepository.findById(providerid).orElse(null);
        }
        if (existing == null && details.getUserid() != null) {
            existing = serviceProviderRepository.findByUserid(details.getUserid()).stream().findFirst().orElse(null);
        }
        if (existing == null) {
            existing = new ServiceProvider();
        }
        if (details.getProvidername() != null) existing.setProvidername(details.getProvidername());
        if (details.getUserid() != null) existing.setUserid(details.getUserid());
        if (details.getGstno() != null) existing.setGstno(details.getGstno());
        if (details.getCityid() != null) existing.setCityid(details.getCityid());
        return serviceProviderRepository.save(existing);
    }

    public void deleteServiceProvider(Integer providerid) {
        serviceProviderRepository.deleteById(providerid);
    }

    public List<Map<String, Object>> getProviderServices(Integer providerid) {
        return serviceProviderTypeRepository.findByProviderid(providerid).stream()
                .map(this::enrichProviderService)
                .collect(Collectors.toList());
    }

    public ServiceProviderType addProviderService(ServiceProviderType providerType) {
        return serviceProviderTypeRepository.save(providerType);
    }

    public ServiceProviderType updateProviderService(Integer serviceprovidertypeid, ServiceProviderType details) {
        ServiceProviderType existing = serviceProviderTypeRepository.findById(serviceprovidertypeid)
                .orElseThrow(() -> new RuntimeException("Provider service not found with id " + serviceprovidertypeid));
        existing.setProviderid(details.getProviderid());
        existing.setServicetypeid(details.getServicetypeid());
        existing.setCost(details.getCost());
        return serviceProviderTypeRepository.save(existing);
    }

    public void deleteProviderService(Integer serviceprovidertypeid) {
        serviceProviderTypeRepository.deleteById(serviceprovidertypeid);
    }

    public List<ServiceType> getServiceTypes() {
        List<ServiceType> existingTypes = serviceTypeRepository.findAll();
        if (existingTypes.size() < 5) {
            List<String> defaultNames = List.of(
                    "Catering & Fine Dining",
                    "Stage Decoration & Floral Setup",
                    "Photography & Videography",
                    "Sound System & DJ / Live Band",
                    "Event Planning & Coordination",
                    "Special Lighting & Visual FX",
                    "Event Security & Bouncer Services",
                    "Host, Anchor & Emcee (MC)",
                    "Makeup & Hair Styling",
                    "Transportation & Valet Parking",
                    "Florist & Garland Setup",
                    "Custom Cake & Dessert Bar"
            );
            List<String> existingLower = existingTypes.stream()
                    .map(st -> st.getServicename() != null ? st.getServicename().toLowerCase() : "")
                    .collect(Collectors.toList());
            for (String name : defaultNames) {
                String prefix = name.toLowerCase().split(" ")[0];
                boolean exists = existingLower.stream().anyMatch(e -> e.contains(prefix));
                if (!exists) {
                    ServiceType st = new ServiceType();
                    st.setServicename(name);
                    serviceTypeRepository.save(st);
                }
            }
            existingTypes = serviceTypeRepository.findAll();
        }
        return existingTypes;
    }

    public ServiceDetails assignServiceToBooking(ServiceDetails serviceDetails) {
        if (serviceDetails.getRequeststatus() == null || serviceDetails.getRequeststatus().isBlank()) {
            serviceDetails.setRequeststatus("pending");
        }
        return serviceDetailsRepository.save(serviceDetails);
    }

    public ServiceDetails updateRequestStatus(Integer servicedetailsid, String requeststatus) {
        ServiceDetails details = serviceDetailsRepository.findById(servicedetailsid)
                .orElseThrow(() -> new RuntimeException("Service request not found with id " + servicedetailsid));
        details.setRequeststatus(requeststatus);
        return serviceDetailsRepository.save(details);
    }

    public List<Map<String, Object>> getProviderRequests(Integer providerid) {
        return serviceDetailsRepository.findByProviderid(providerid).stream()
                .map(this::enrichServiceRequest)
                .collect(Collectors.toList());
    }

    private ServiceProvider findProvider(Integer providerid) {
        return serviceProviderRepository.findById(providerid)
                .orElseThrow(() -> new RuntimeException("Service provider not found with id " + providerid));
    }

    private Map<String, Object> enrichProvider(ServiceProvider provider) {
        Map<String, Object> map = new HashMap<>();
        map.put("providerid", provider.getProviderid());
        map.put("providername", provider.getProvidername());
        map.put("userid", provider.getUserid());
        map.put("gstno", provider.getGstno());
        map.put("cityid", provider.getCityid());

        if (provider.getCityid() != null) {
            City city = cityRepository.findById(provider.getCityid()).orElse(null);
            if (city != null) {
                map.put("cityName", city.getCityname());
                map.put("stateid", city.getStateid());
            }
        }

        if (provider.getUserid() != null) {
            User user = userRepository.findById(provider.getUserid()).orElse(null);
            if (user != null) {
                map.put("username", user.getUsername());
                map.put("firstname", user.getFirstname());
                map.put("lastname", user.getLastname());
                map.put("email", user.getEmail());
                map.put("contactnumber", user.getContactnumber());
            }
        }

        map.put("services", getProviderServices(provider.getProviderid()));

        return map;
    }

    private Map<String, Object> enrichProviderService(ServiceProviderType providerType) {
        Map<String, Object> map = new HashMap<>();
        map.put("serviceprovidertypeid", providerType.getServiceprovidertypeid());
        map.put("providerid", providerType.getProviderid());
        map.put("servicetypeid", providerType.getServicetypeid());
        map.put("cost", providerType.getCost());

        ServiceType serviceType = serviceTypeRepository.findById(providerType.getServicetypeid()).orElse(null);
        map.put("servicename", serviceType != null ? serviceType.getServicename() : "Service");
        return map;
    }

    private Map<String, Object> enrichServiceRequest(ServiceDetails serviceDetails) {
        Map<String, Object> map = new HashMap<>();
        map.put("servicedetailsid", serviceDetails.getServicedetailsid());
        map.put("userid", serviceDetails.getUserid());
        map.put("bookingid", serviceDetails.getBookingid());
        map.put("providerid", serviceDetails.getProviderid());
        map.put("requeststatus", serviceDetails.getRequeststatus());

        if (serviceDetails.getUserid() != null) {
            User user = userRepository.findById(serviceDetails.getUserid()).orElse(null);
            if (user != null) {
                map.put("customerName", (user.getFirstname() + " " + user.getLastname()).trim());
                map.put("customerPhone", user.getContactnumber());
            }
        }

        if (serviceDetails.getBookingid() != null) {
            Booking booking = bookingRepository.findById(serviceDetails.getBookingid()).orElse(null);
            if (booking != null) {
                map.put("bookingdate", booking.getBookingdate());
                map.put("bookingstatus", booking.getBookingstatus());
                map.put("venueid", booking.getVenueid());
            }
        }

        return map;
    }
}
