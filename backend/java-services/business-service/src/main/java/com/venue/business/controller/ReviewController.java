package com.venue.business.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.venue.business.entity.Review;
import com.venue.business.service.ReviewService;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;

    public ReviewController(ReviewService reviewService) {
        this.reviewService = reviewService;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllReviews() {
        return ResponseEntity.ok(reviewService.getAllReviews());
    }

    @GetMapping("/user/{userid}")
    public ResponseEntity<List<Map<String, Object>>> getReviewsByUser(@PathVariable Integer userid) {
        return ResponseEntity.ok(reviewService.getReviewsByUser(userid));
    }

    @PostMapping
    public ResponseEntity<Review> addReview(@RequestBody Review review, Authentication authentication) {
        return ResponseEntity.ok(reviewService.addReview(review, authentication));
    }
}
