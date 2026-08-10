package com.venue.transaction.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.venue.transaction.entity.Payment;
import com.venue.transaction.service.PaymentService;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping
    public ResponseEntity<Payment> createPayment(@RequestBody Payment payment) {
        return ResponseEntity.ok(paymentService.createPayment(payment));
    }

    @GetMapping
    public ResponseEntity<List<Payment>> getAllPayments() {
        return ResponseEntity.ok(paymentService.getAllPayments());
    }

    @GetMapping("/user/{userid}")
    public ResponseEntity<List<Payment>> getPaymentsByUser(@PathVariable Integer userid) {
        return ResponseEntity.ok(paymentService.getPaymentsByUser(userid));
    }

    @GetMapping("/booking/{bookingid}")
    public ResponseEntity<List<Payment>> getPaymentsByBooking(@PathVariable Integer bookingid) {
        return ResponseEntity.ok(paymentService.getPaymentsByBooking(bookingid));
    }
}
