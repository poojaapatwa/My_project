package com.venue.business.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "servicedetails")
@Data
public class ServiceDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer servicedetailsid;

    private Integer userid;

    private Integer bookingid;

    private Integer providerid;

    private String requeststatus;
}
