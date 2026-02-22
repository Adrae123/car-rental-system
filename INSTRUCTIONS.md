# Car Rental System

Project realized with Spring Boot + Thymeleaf.

## Features
- **Authentication**: Custom Login for User and Admin.
- **Admin Dashboard**: Manage Vehicles (Add/Edit/Delete), View Bookings.
- **User Dashboard**: Browse Fleet, Book Vehicles, View My Bookings.
- **Design**: Premium White & Light Brown theme (Blanc et Marron Clair).

## Credentials

### Admin
- **Username**: `admin`
- **Password**: `admin`
- **Access**: Full access to Admin Panel, Vehicle Management.

### User
- **Username**: `user`
- **Password**: `password`
- **Access**: Can book vehicles and view own bookings.

## How to Run
1. Open terminal in this folder.
2. Run the application:
   ```bash
   ./mvnw spring-boot:run
   ```
3. Open browser at `http://localhost:8080`.

## Technical Details
- **Backend**: Spring Boot 2.x/3.x
- **Frontend**: Thymeleaf with Bootstrap 5
- **Database**: H2 In-Memory (Data resets on restart)
- **Security**: Spring Security (Form Login)
