package com.venue.business.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalTime;

@Entity
@Table(name = "timeslot")
@Data
public class TimeSlot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer slotid;

    private Integer venueid;

    private LocalTime starttime;

    private LocalTime endtime;
}
