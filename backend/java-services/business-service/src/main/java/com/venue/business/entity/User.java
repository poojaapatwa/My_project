package com.venue.business.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "users")
@Data
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer userid;

    private String username;

    private String password;

    private String firstname;

    private String lastname;

    private String email;

    @Column(name = "contactnumber")
    private String contactnumber;

    private Integer roleid;
}