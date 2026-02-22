package com.carrental.car_rental_system.service;

import com.carrental.car_rental_system.entity.Vehicle;
import com.carrental.car_rental_system.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class VehicleService {
    
    @Autowired
    private VehicleRepository vehicleRepository;
    
    public List<Vehicle> getAllVehicles() {
        return vehicleRepository.findAll();
    }
    
    public Vehicle getVehicleById(Long id) {
        return vehicleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Véhicule non trouvé avec l'id: " + id));
    }
    
    public Vehicle saveVehicle(Vehicle vehicle) {
        return vehicleRepository.save(vehicle);
    }
    
    public void deleteVehicle(Long id) {
        if (!vehicleRepository.existsById(id)) {
            throw new RuntimeException("Véhicule non trouvé avec l'id: " + id);
        }
        vehicleRepository.deleteById(id);
    }
    
    public Vehicle getMostExpensiveVehicle() {
        List<Vehicle> vehicles = vehicleRepository.findAllOrderByDailyRateDesc();
        return vehicles.isEmpty() ? null : vehicles.get(0);
    }
    
    public List<Vehicle> getAvailableVehicles() {
        return vehicleRepository.findByAvailableTrue();
    }
}