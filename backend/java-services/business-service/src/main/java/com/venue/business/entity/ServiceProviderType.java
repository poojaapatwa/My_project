package com.venue.business.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.math.BigDecimal;

@Entity
@Table(name = "serviceprovidertype")
@Data
public class ServiceProviderType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer serviceprovidertypeid;

    private Integer servicetypeid;

    private Integer providerid;

    private BigDecimal cost;
}
