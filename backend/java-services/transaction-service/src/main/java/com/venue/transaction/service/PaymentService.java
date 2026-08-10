package com.venue.transaction.service;

import org.springframework.stereotype.Service;
import com.venue.transaction.entity.Payment;
import com.venue.transaction.repository.PaymentRepository;

import java.time.LocalDate;
import java.util.List;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;

    public PaymentService(PaymentRepository paymentRepository) {
        this.paymentRepository = paymentRepository;
    }

    public Payment createPayment(Payment payment) {
        if (payment.getPaymentdate() == null) {
            payment.setPaymentdate(LocalDate.now());
        }
        return paymentRepository.save(payment);
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    public List<Payment> getPaymentsByUser(Integer userid) {
        return paymentRepository.findByUserid(userid);
    }

    public List<Payment> getPaymentsByBooking(Integer bookingid) {
        return paymentRepository.findByBookingid(bookingid);
    }
}
