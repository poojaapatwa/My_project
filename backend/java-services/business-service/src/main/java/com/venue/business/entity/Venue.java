package com.venue.business.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Entity
@Table(name = "venue")
@Data
public class Venue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer venueid;

    private Integer venuetypeid;

    private Integer userid;

    private Integer cityid;

    private String venuename;

    private String address;

    private Integer capacity;

    private BigDecimal priceperday;

    private String registrationnumber;

    private String gstno;

    @Column(name = "imageurl", columnDefinition = "LONGTEXT")
    private String imageurl;
}
