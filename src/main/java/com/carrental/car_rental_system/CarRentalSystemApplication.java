package com.carrental.car_rental_system;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = {
    "com.carrental.car_rental_system",
    "com.carrental.car_rental_system.controller",
    "com.carrental.car_rental_system.service",
    "com.carrental.car_rental_system.repository",
    "com.carrental.car_rental_system.config",
    "com.carrental.car_rental_system.entity"
})
public class CarRentalSystemApplication {
    public static void main(String[] args) {
        SpringApplication.run(CarRentalSystemApplication.class, args);
        System.out.println("🚗 Application Car Rental System démarrée !");
        System.out.println("📡 API disponible sur : http://localhost:8080");
        System.out.println("🌐 Interface web : http://localhost:8080/");
        System.out.println("🗄️  H2 Console : http://localhost:8080/h2-console");
        System.out.println("🔐 Admin : admin/admin | User : user/password");
    }
}