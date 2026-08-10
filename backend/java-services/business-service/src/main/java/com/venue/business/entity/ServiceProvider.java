package com.venue.business.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "serviceprovider")
@Data
public class ServiceProvider {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer providerid;

    private String providername;

    private Integer userid;

    private String gstno;

    private Integer cityid;
}
