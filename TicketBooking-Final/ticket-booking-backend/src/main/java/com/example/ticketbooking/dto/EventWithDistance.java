package com.example.ticketbooking.dto;

import com.example.ticketbooking.model.Event;

public class EventWithDistance {
    private Event event;
    private Double distanceKm;

    public EventWithDistance() {}

    public EventWithDistance(Event event, Double distanceKm) {
        this.event = event;
        this.distanceKm = distanceKm;
    }

    public Event getEvent() { return event; }
    public void setEvent(Event event) { this.event = event; }

    public Double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(Double distanceKm) { this.distanceKm = distanceKm; }
}
