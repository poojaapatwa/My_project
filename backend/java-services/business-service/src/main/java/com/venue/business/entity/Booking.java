package com.venue.business.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Entity
@Table(name = "booking")
@Data
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer bookingid;

    private Integer userid;

    private Integer venueid;

    private LocalDate bookingdate;

    private Boolean bookingstatus;

    private Integer slotid;
}
