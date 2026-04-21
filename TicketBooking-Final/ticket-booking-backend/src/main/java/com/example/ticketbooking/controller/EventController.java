package com.example.ticketbooking.controller;

import com.example.ticketbooking.dto.EventWithDistance;
import com.example.ticketbooking.model.Event;
import com.example.ticketbooking.repository.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/events")
public class EventController {

    @Autowired
    private EventRepository eventRepository;

    @GetMapping
    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    @GetMapping("/recommendations")
    public List<EventWithDistance> getRecommendations(
            @RequestParam double lat, 
            @RequestParam double lon) {
        
        List<Event> allEvents = eventRepository.findAll();
        
        return allEvents.stream()
                .filter(event -> event.getLatitude() != null && event.getLongitude() != null)
                .map(event -> {
                    double distance = calculateHaversineDistance(lat, lon, event.getLatitude(), event.getLongitude());
                    return new EventWithDistance(event, distance);
                })
                .sorted(Comparator.comparing(EventWithDistance::getDistanceKm))
                .collect(Collectors.toList());
    }

    /**
     * Calculates the distance in kilometers between two points using the Haversine formula
     */
    private double calculateHaversineDistance(double lat1, double lon1, double lat2, double lon2) {
        final int R = 6371; // Radius of the earth in km
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c; // Distance in km
    }
}
