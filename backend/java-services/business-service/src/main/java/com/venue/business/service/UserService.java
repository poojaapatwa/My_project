package com.venue.business.service;

import java.util.List;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.venue.business.entity.User;
import com.venue.business.entity.Venue;
import com.venue.business.entity.Booking;
import com.venue.business.entity.ServiceProvider;
import com.venue.business.repository.*;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final VenueService venueService;
    private final VenueRepository venueRepository;
    private final BookingRepository bookingRepository;
    private final ReviewRepository reviewRepository;
    private final PaymentRepository paymentRepository;
    private final ServiceDetailsRepository serviceDetailsRepository;
    private final ServiceProviderRepository serviceProviderRepository;
    private final ServiceProviderTypeRepository serviceProviderTypeRepository;

    public UserService(UserRepository userRepository, 
                       PasswordEncoder passwordEncoder,
                       VenueService venueService,
                       VenueRepository venueRepository,
                       BookingRepository bookingRepository,
                       ReviewRepository reviewRepository,
                       PaymentRepository paymentRepository,
                       ServiceDetailsRepository serviceDetailsRepository,
                       ServiceProviderRepository serviceProviderRepository,
                       ServiceProviderTypeRepository serviceProviderTypeRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.venueService = venueService;
        this.venueRepository = venueRepository;
        this.bookingRepository = bookingRepository;
        this.reviewRepository = reviewRepository;
        this.paymentRepository = paymentRepository;
        this.serviceDetailsRepository = serviceDetailsRepository;
        this.serviceProviderRepository = serviceProviderRepository;
        this.serviceProviderTypeRepository = serviceProviderTypeRepository;
    }

    public User getUserById(Integer id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }

    @Transactional
    public User registerUser(User user) {
        if (user.getUsername() == null || user.getUsername().trim().isEmpty()) {
            throw new RuntimeException("Username is required");
        }
        if (userRepository.findByUsername(user.getUsername().trim()).isPresent()) {
            throw new RuntimeException("Username is already taken");
        }
        if (user.getEmail() != null && userRepository.findByEmail(user.getEmail().trim()).isPresent()) {
            throw new RuntimeException("Email address is already registered");
        }
        if (user.getContactnumber() == null || !user.getContactnumber().trim().matches("^\\d{10}$")) {
            throw new RuntimeException("Contact number must be exactly 10 digits");
        }

        // Hash raw password with BCrypt
        if (user.getPassword() != null && !user.getPassword().isEmpty()) {
            user.setPassword(passwordEncoder.encode(user.getPassword()));
        }

        if (user.getRoleid() == null) {
            user.setRoleid(2); // Default to Customer role
        }

        return userRepository.save(user);
    }

    public Optional<User> authenticateUser(String username, String rawPassword) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            String storedPassword = user.getPassword();
            
            if (storedPassword != null && passwordEncoder.matches(rawPassword, storedPassword)) {
                return Optional.of(user);
            }
        }
        return Optional.empty();
    }

    @Transactional
    public User updateUser(Integer id, User user) {
        User existing = getUserById(id);

        if (user.getUsername() != null && !user.getUsername().trim().isEmpty()) {
            existing.setUsername(user.getUsername().trim());
        }
        if (user.getFirstname() != null) {
            existing.setFirstname(user.getFirstname());
        }
        if (user.getLastname() != null) {
            existing.setLastname(user.getLastname());
        }
        if (user.getEmail() != null && !user.getEmail().trim().isEmpty()) {
            existing.setEmail(user.getEmail());
        }
        if (user.getContactnumber() != null && !user.getContactnumber().trim().isEmpty()) {
            if (!user.getContactnumber().trim().matches("^\\d{10}$")) {
                throw new RuntimeException("Contact number must be exactly 10 digits");
            }
            existing.setContactnumber(user.getContactnumber().trim());
        }
        if (user.getRoleid() != null) {
            existing.setRoleid(user.getRoleid());
        }

        if (user.getPassword() != null && !user.getPassword().trim().isEmpty()) {
            existing.setPassword(passwordEncoder.encode(user.getPassword().trim()));
        }

        return userRepository.save(existing);
    }

    public Optional<User> findUser(Integer id) {
        return userRepository.findById(id);
    }

    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Transactional
    public void deleteUser(Integer id) {
        // 1. Cascade delete all venues owned by this user (which deletes associated bookings, timeslots, reviews)
        List<Venue> ownedVenues = venueRepository.findByUserid(id);
        if (ownedVenues != null && !ownedVenues.isEmpty()) {
            for (Venue v : ownedVenues) {
                venueService.deleteVenue(v.getVenueid());
            }
        }

        // 2. Cascade delete all bookings made by this user
        List<Booking> userBookings = bookingRepository.findByUserid(id);
        if (userBookings != null && !userBookings.isEmpty()) {
            for (Booking b : userBookings) {
                if (b.getBookingid() != null) {
                    paymentRepository.deleteAll(paymentRepository.findByBookingid(b.getBookingid()));
                    serviceDetailsRepository.deleteAll(serviceDetailsRepository.findByBookingid(b.getBookingid()));
                }
            }
            bookingRepository.deleteAll(userBookings);
        }

        // 3. Cascade delete reviews written by this user
        reviewRepository.deleteAll(reviewRepository.findByUserid(id));

        // 4. Cascade delete payments made by this user
        paymentRepository.deleteAll(paymentRepository.findByUserId(id));

        // 5. Cascade delete service details for this user
        serviceDetailsRepository.deleteAll(serviceDetailsRepository.findByUserid(id));

        // 6. Cascade delete service provider profiles owned by this user
        List<ServiceProvider> providers = serviceProviderRepository.findByUserid(id);
        if (providers != null && !providers.isEmpty()) {
            for (ServiceProvider sp : providers) {
                serviceProviderTypeRepository.deleteAll(serviceProviderTypeRepository.findByProviderid(sp.getProviderid()));
            }
            serviceProviderRepository.deleteAll(providers);
        }

        // 7. Delete the user
        if (userRepository.existsById(id)) {
            userRepository.deleteById(id);
        }
    }
}
