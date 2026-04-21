package com.example.ticketbooking.controller;

import com.example.ticketbooking.dto.BookingRequest;
import com.example.ticketbooking.model.Booking;
import com.example.ticketbooking.model.Event;
import com.example.ticketbooking.model.User;
import com.example.ticketbooking.repository.BookingRepository;
import com.example.ticketbooking.repository.EventRepository;
import com.example.ticketbooking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Optional;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody BookingRequest request) {
        Optional<Event> eventOpt = eventRepository.findById(request.getEventId());
        if (!eventOpt.isPresent()) {
            return ResponseEntity.badRequest().body("Event not found");
        }
        Event event = eventOpt.get();

        if (event.getAvailableTickets() < request.getNumberOfTickets()) {
            return ResponseEntity.badRequest().body("Not enough tickets available");
        }

        // Validate or Create Default User for this demo if missing
        User user;
        if (request.getUserId() != null) {
            user = userRepository.findById(request.getUserId()).orElse(null);
            if(user == null) return ResponseEntity.badRequest().body("User not found");
        } else {
            // For Demo: Auto create a guest user if user ID is not passed
            user = new User();
            user.setName("Guest User");
            user.setEmail("guest_" + System.currentTimeMillis() + "@example.com");
            user = userRepository.save(user);
        }

        Booking booking = new Booking();
        booking.setUser(user);
        booking.setEvent(event);
        booking.setNumberOfTickets(request.getNumberOfTickets());
        booking.setTotalPrice(event.getPrice().multiply(new BigDecimal(request.getNumberOfTickets())));

        // Update available tickets
        event.setAvailableTickets(event.getAvailableTickets() - request.getNumberOfTickets());
        eventRepository.save(event);

        bookingRepository.save(booking);

        return ResponseEntity.ok(booking);
    }
}
