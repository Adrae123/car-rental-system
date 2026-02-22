package com.carrental.car_rental_system.repository;

import com.carrental.car_rental_system.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    
    // Trouver toutes les réservations pour un véhicule donné
    List<Booking> findByVehicleId(Long vehicleId);
}