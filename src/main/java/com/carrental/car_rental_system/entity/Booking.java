package com.carrental.car_rental_system.entity;

import javax.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "booking")
public class Booking {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "client_name", nullable = false)
    private String clientName;
    
    @Column(name = "booking_date", nullable = false)
    private LocalDate bookingDate;
    
    @Column(name = "number_of_days", nullable = false)
    private Integer numberOfDays;
    
    @ManyToOne
    @JoinColumn(name = "car_id", nullable = false)
    private Vehicle vehicle;
    
    // Constructeur par défaut (IMPORTANT pour Spring)
    public Booking() {}
    
    // Getters et setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getClientName() { return clientName; }
    public void setClientName(String clientName) { this.clientName = clientName; }
    
    public LocalDate getBookingDate() { return bookingDate; }
    public void setBookingDate(LocalDate bookingDate) { this.bookingDate = bookingDate; }
    
    public Integer getNumberOfDays() { return numberOfDays; }
    public void setNumberOfDays(Integer numberOfDays) { this.numberOfDays = numberOfDays; }
    
    public Vehicle getVehicle() { return vehicle; }
    public void setVehicle(Vehicle vehicle) { this.vehicle = vehicle; }
    
    @Override
    public String toString() {
        return "Booking{" +
               "id=" + id +
               ", clientName='" + clientName + '\'' +
               ", bookingDate=" + bookingDate +
               ", numberOfDays=" + numberOfDays +
               ", vehicle=" + (vehicle != null ? vehicle.getId() : "null") +
               '}';
    }
}