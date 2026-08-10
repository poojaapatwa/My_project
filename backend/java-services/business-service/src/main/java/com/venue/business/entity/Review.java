package com.venue.business.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "review")
@Data
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer reviewid;

    private Integer userid;

    private Integer venueid;

    private Integer rating;

    private String reviewtext;

    private LocalDateTime reviewdate;
}
