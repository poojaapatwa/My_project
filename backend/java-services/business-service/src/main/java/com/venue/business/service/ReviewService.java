package com.venue.business.service;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import com.venue.business.entity.Review;
import com.venue.business.entity.User;
import com.venue.business.entity.Venue;
import com.venue.business.repository.ReviewRepository;
import com.venue.business.repository.UserRepository;
import com.venue.business.repository.VenueRepository;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final VenueRepository venueRepository;
    private final UserRepository userRepository;

    public ReviewService(ReviewRepository reviewRepository, VenueRepository venueRepository, UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.venueRepository = venueRepository;
        this.userRepository = userRepository;
    }

    public List<Map<String, Object>> getAllReviews() {
        List<Review> reviews = reviewRepository.findAll();
        return reviews.stream().map(r -> {
            Map<String, Object> map = new HashMap<>();
            map.put("reviewid", r.getReviewid());
            map.put("userid", r.getUserid());
            map.put("venueid", r.getVenueid());
            map.put("rating", r.getRating() != null ? r.getRating() : 5);
            map.put("reviewtext", r.getReviewtext());
            map.put("reviewdate", r.getReviewdate());

            if (r.getUserid() != null) {
                User u = userRepository.findById(r.getUserid()).orElse(null);
                if (u != null) {
                    String fullName = ((u.getFirstname() != null ? u.getFirstname() : "") + " " + (u.getLastname() != null ? u.getLastname() : "")).trim();
                    map.put("reviewerName", !fullName.isEmpty() ? fullName : u.getUsername());
                    map.put("roleName", u.getRoleid() != null && u.getRoleid() == 3 ? "Venue Partner" : u.getRoleid() != null && u.getRoleid() == 4 ? "Corporate Planner" : "Event Organizer");
                }
            }
            if (!map.containsKey("reviewerName")) {
                map.put("reviewerName", "Verified Client");
                map.put("roleName", "Event Client");
            }

            if (r.getVenueid() != null) {
                Venue v = venueRepository.findById(r.getVenueid()).orElse(null);
                if (v != null) {
                    map.put("venuename", v.getVenuename());
                }
            }
            return map;
        }).collect(Collectors.toList());
    }

    public List<Map<String, Object>> getReviewsByUser(Integer userid) {
        List<Review> reviews = reviewRepository.findByUserid(userid);
        return reviews.stream().map(r -> {
            Map<String, Object> map = new HashMap<>();
            map.put("reviewid", r.getReviewid());
            map.put("userid", r.getUserid());
            map.put("venueid", r.getVenueid());
            map.put("rating", r.getRating());
            map.put("reviewtext", r.getReviewtext());
            map.put("reviewdate", r.getReviewdate());

            if (r.getVenueid() != null) {
                Venue v = venueRepository.findById(r.getVenueid()).orElse(null);
                if (v != null) {
                    map.put("venuename", v.getVenuename());
                }
            }
            return map;
        }).collect(Collectors.toList());
    }

    public Review addReview(Review review, Authentication authentication) {
        if (review.getUserid() == null) {
            String username = authentication != null ? authentication.getName() : null;
            if (username == null) {
                Authentication auth = SecurityContextHolder.getContext().getAuthentication();
                if (auth != null) {
                    username = auth.getName();
                }
            }
            if (username != null && !"anonymousUser".equalsIgnoreCase(username)) {
                userRepository.findByUsername(username).ifPresent(u -> review.setUserid(u.getUserid()));
            }
        }
        if (review.getReviewdate() == null) {
            review.setReviewdate(LocalDateTime.now());
        }
        return reviewRepository.save(review);
    }
}
