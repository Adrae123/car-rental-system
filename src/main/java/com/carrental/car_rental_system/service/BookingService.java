package com.carrental.car_rental_system.service;

import com.carrental.car_rental_system.entity.Booking;
import com.carrental.car_rental_system.entity.Vehicle;
import com.carrental.car_rental_system.repository.BookingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BookingService {
    
    @Autowired
    private BookingRepository bookingRepository;
    
    @Autowired
    private VehicleService vehicleService;
    
    // AJOUTEZ CETTE MÉTHODE
    public Booking getBookingById(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found with id: " + id));
    }
    
    @Transactional
    public Booking createBooking(Long vehicleId, Booking booking) {
        System.out.println("=== BookingService.createBooking ===");
        System.out.println("Vehicle ID: " + vehicleId);
        System.out.println("Booking: " + booking);
        
        // Vérifier le véhicule
        Vehicle vehicle = vehicleService.getVehicleById(vehicleId);
        if (vehicle == null) {
            throw new RuntimeException("Vehicle not found with id: " + vehicleId);
        }
        
        // Vérifier la disponibilité
        if (!vehicle.getAvailable()) {
            throw new RuntimeException("Vehicle is not available");
        }
        
        // Associer le véhicule
        booking.setVehicle(vehicle);
        
        // Marquer le véhicule comme indisponible
        vehicle.setAvailable(false);
        vehicleService.saveVehicle(vehicle);
        
        // Sauvegarder la réservation
        Booking savedBooking = bookingRepository.save(booking);
        System.out.println("Booking saved with ID: " + savedBooking.getId());
        
        return savedBooking;
    }
    
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }
    
    // Ajoutez aussi cette méthode si elle est utilisée
    @Transactional
    public void deleteBooking(Long id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found with id: " + id));
        
        // Libérer le véhicule
        Vehicle vehicle = booking.getVehicle();
        if (vehicle != null) {
            vehicle.setAvailable(true);
            vehicleService.saveVehicle(vehicle);
        }
        
        bookingRepository.deleteById(id);
    }
}