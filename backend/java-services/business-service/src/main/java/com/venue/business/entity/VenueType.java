package com.venue.business.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "venuetype")
@Data
public class VenueType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer venuetypeid;

    private String venuetypename;

    @Column(name = "imageurl", columnDefinition = "LONGTEXT")
    private String imageurl;
}
