package com.carrental.car_rental_system.repository;

import com.carrental.car_rental_system.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    
    // JPQL pour trouver la voiture la plus chère
    @Query("SELECT v FROM Vehicle v ORDER BY v.dailyRate DESC")
    List<Vehicle> findAllOrderByDailyRateDesc();
    
    // Méthode pour trouver les voitures disponibles
    List<Vehicle> findByAvailableTrue();
}