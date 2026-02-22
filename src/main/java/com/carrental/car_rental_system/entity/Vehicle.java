package com.carrental.car_rental_system.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import javax.persistence.*;
//import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Vehicle {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String brand;
    private String model;
    private Double dailyRate;
    private Boolean available = true;
    
    @OneToMany(mappedBy = "vehicle", cascade = CascadeType.REMOVE)
    @JsonBackReference
    private List<Booking> bookings = new ArrayList<>();
    
    // Constructeurs
    public Vehicle() {}
    
    public Vehicle(String brand, String model, Double dailyRate) {
        this.brand = brand;
        this.model = model;
        this.dailyRate = dailyRate;
    }
    
    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    
    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }
    
    public Double getDailyRate() { return dailyRate; }
    public void setDailyRate(Double dailyRate) { this.dailyRate = dailyRate; }
    
    public Boolean getAvailable() { return available; }
    public void setAvailable(Boolean available) { this.available = available; }
    
    public List<Booking> getBookings() { return bookings; }
    public void setBookings(List<Booking> bookings) { this.bookings = bookings; }
}