package com.vulnapp.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String username;

    // VULN: Password stored in plain/weakly-hashed form, returned in API responses
    private String password;

    private String email;
    private String role;

    // VULN: SSN stored in plain text — sensitive data exposure
    private String ssn;

    // VULN: Credit card stored in plain text
    private String creditCard;

    private String address;
    private boolean active = true;
}
