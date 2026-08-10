package com.venue.business.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "payment")
@Data
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer paymentid;

    private Integer bookingid;

    private Integer userid;

    private BigDecimal totalamount;

    private LocalDate paymentdate;
}
