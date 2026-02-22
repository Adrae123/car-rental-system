package com.carrental.car_rental_system.controller;

import com.carrental.car_rental_system.entity.Vehicle;
import com.carrental.car_rental_system.entity.Booking;
import com.carrental.car_rental_system.service.VehicleService;
import com.carrental.car_rental_system.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@Controller
public class MainController {
    
    @Autowired
    private VehicleService vehicleService;
    
    @Autowired
    private BookingService bookingService;
    
    // === PUBLIC ROUTES ===
    
    @GetMapping("/")
    public String home(Model model) {
        List<Vehicle> availableVehicles = vehicleService.getAvailableVehicles();
        List<Vehicle> allVehicles = vehicleService.getAllVehicles();
        
        model.addAttribute("vehicles", availableVehicles); // For the list display
        model.addAttribute("totalVehiclesCount", allVehicles.size()); // For the stats
        model.addAttribute("availableVehiclesCount", availableVehicles.size()); // For the stats
        model.addAttribute("user", getCurrentUser());
        model.addAttribute("isAdmin", isAdmin());
        return "index";
    }
    
    @GetMapping("/login")
    public String login() {
        return "login";
    }
    
    @GetMapping("/vehicles")
    public String vehicles(Model model) {
        List<Vehicle> allVehicles = vehicleService.getAllVehicles();
        model.addAttribute("vehicles", allVehicles);
        model.addAttribute("user", getCurrentUser());
        model.addAttribute("isAdmin", isAdmin());
        return "vehicles";
    }
    
    @GetMapping("/bookings")
    public String bookings(Model model) {
        List<Booking> allBookings = bookingService.getAllBookings(); // Note: In a real app, should filter by user
        model.addAttribute("bookings", allBookings);
        model.addAttribute("user", getCurrentUser());
        model.addAttribute("isAdmin", isAdmin());
        return "bookings";
    }
    
    // === ADMIN ROUTES ===
    
    @GetMapping("/admin")
    public String adminDashboard(Model model) {
        List<Vehicle> vehicles = vehicleService.getAllVehicles();
        List<Booking> bookings = bookingService.getAllBookings();
        model.addAttribute("vehicles", vehicles);
        model.addAttribute("bookings", bookings);
        model.addAttribute("user", getCurrentUser());
        model.addAttribute("isAdmin", isAdmin());
        return "admin";
    }
    
    @GetMapping("/vehicles/new")
    public String newVehicleForm(Model model) {
        model.addAttribute("vehicle", new Vehicle());
        model.addAttribute("user", getCurrentUser());
        model.addAttribute("isAdmin", isAdmin());
        return "vehicle-form";
    }
    
    @PostMapping("/vehicles")
    public String createVehicle(@ModelAttribute Vehicle vehicle) {
        vehicleService.saveVehicle(vehicle);
        return "redirect:/admin";
    }
    
    @GetMapping("/bookings/new/{vehicleId}")
    public String newBookingForm(@PathVariable Long vehicleId, Model model) {
        try {
            Vehicle vehicle = vehicleService.getVehicleById(vehicleId);
            if (vehicle == null) {
                throw new RuntimeException("Vehicle not found with id: " + vehicleId);
            }
            
            Booking booking = new Booking();
            booking.setVehicle(vehicle);
            
            model.addAttribute("booking", booking);
            model.addAttribute("vehicle", vehicle);
            model.addAttribute("user", getCurrentUser());
            model.addAttribute("isAdmin", isAdmin());
            
            return "booking-form";
        } catch (Exception e) {
            model.addAttribute("error", "Error loading booking form: " + e.getMessage());
            return "error";
        }
    }
    
    @PostMapping("/bookings")
    public String createBooking(
        @RequestParam("clientName") String clientName,
        @RequestParam("bookingDate") String bookingDateStr,
        @RequestParam("numberOfDays") Integer numberOfDays,
        @RequestParam("vehicleId") Long vehicleId) {
        
        try {
            // Create Booking object
            Booking booking = new Booking();
            booking.setClientName(clientName);
            booking.setBookingDate(LocalDate.parse(bookingDateStr));
            booking.setNumberOfDays(numberOfDays);
            
            // Call service
            bookingService.createBooking(vehicleId, booking);
            
            return "redirect:/bookings?success=true";
        } catch (Exception e) {
            e.printStackTrace();
            return "redirect:/bookings/new/" + vehicleId + "?error=" + e.getMessage();
        }
    }
    
    @PostMapping("/vehicles/delete/{id}")
    public String deleteVehicle(@PathVariable Long id) {
        vehicleService.deleteVehicle(id);
        return "redirect:/admin";
    }

    @PostMapping("/vehicles/update")
    public String updateVehicle(@ModelAttribute Vehicle vehicle) {
        vehicleService.saveVehicle(vehicle);
        return "redirect:/admin";
    }
    
    @PostMapping("/bookings/delete/{id}")
    public String deleteBooking(@PathVariable Long id) {
        try {
            bookingService.deleteBooking(id);
            return "redirect:/admin?success=deleted";
        } catch (Exception e) {
            return "redirect:/admin?error=" + e.getMessage();
        }
    }
    
    // === HELPER ===
    
    private String getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return "Guest";
        return auth.getName();
    }
    
    private boolean isAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}