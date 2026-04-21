import React, { useState, useEffect } from 'react';
import './index.css';
import GeoRecommendations from './components/GeoRecommendations';

const API_BASE_URL = 'http://localhost:8080/api';

function App() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Booking Modal State
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [bookingStatus, setBookingStatus] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/events`);
      if (!response.ok) throw new Error('Failed to fetch events');
      const data = await response.json();
      setEvents(data);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleBookTickets = async (e) => {
    e.preventDefault();
    setBookingStatus('loading');
    
    try {
      const response = await fetch(`${API_BASE_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          eventId: selectedEvent.id,
          numberOfTickets: parseInt(tickets)
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Booking failed');
      }

      setBookingStatus('success');
      fetchEvents(); // Refresh available tickets list
      
      setTimeout(() => {
        closeModal();
      }, 2000);
      
    } catch (err) {
      setBookingStatus(err.message);
    }
  };

  const openModal = (event) => {
    setSelectedEvent(event);
    setTickets(1);
    setBookingStatus(null);
  };

  const closeModal = () => {
    setSelectedEvent(null);
    setBookingStatus(null);
  };

  return (
    <>
      <div className="bg-glow"></div>
      <div className="app-container">
        <h1>Exclusive Events Ticket Booking</h1>

        {/* New Geo Recommendations Component */}
        <GeoRecommendations openModal={openModal} />

        <hr style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '3rem 0' }} />

        <h2>All Tamil Nadu Events</h2>

        {loading && <p style={{textAlign: 'center'}}>Loading events...</p>}
        {error && <p style={{color: 'red', textAlign: 'center'}}>Error: {error}. Is the Spring Boot backend running?</p>}

        {!loading && !error && (
          <div className="event-grid">
            {events.map((event) => (
              <div key={event.id} className="event-card">
                <img 
                  src={event.imageUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1000'} 
                  alt={event.title} 
                  className="event-image"
                />
                <div className="event-content">
                  <h3 className="event-title">{event.title}</h3>
                  <div className="event-meta">
                    <span>{new Date(event.eventDate).toLocaleDateString()}</span>
                    <span>{event.location}</span>
                  </div>
                  <p className="event-meta" style={{marginBottom: '0.5rem'}}>{event.description}</p>
                  <p className="event-meta">Available: {event.availableTickets} tickets</p>
                  <div className="event-price">${event.price}</div>
                  
                  <button 
                    className="btn" 
                    onClick={() => openModal(event)}
                    disabled={event.availableTickets <= 0}
                  >
                    {event.availableTickets > 0 ? 'Book Now' : 'Sold Out'}
                  </button>
                </div>
              </div>
            ))}
            {events.length === 0 && <p style={{textAlign:'center', gridColumn:'1/-1'}}>No events found. Did you run the SQL script?</p>}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {selectedEvent && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <button className="close-btn" onClick={closeModal}>&times;</button>
            <h2>Book Tickets for {selectedEvent.title}</h2>
            
            {bookingStatus === 'success' ? (
              <div className="success-message">
                Booking confirmed successfully!
              </div>
            ) : (
              <form onSubmit={handleBookTickets}>
                {bookingStatus && bookingStatus !== 'loading' && (
                   <p style={{color: '#e92a67', marginBottom: '1rem'}}>{bookingStatus}</p>
                )}
                <div className="form-group">
                  <label className="form-label">Number of Tickets</label>
                  <input 
                    type="number" 
                    min="1" 
                    max={selectedEvent.availableTickets}
                    className="form-control" 
                    value={tickets}
                    onChange={(e) => setTickets(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '1rem'}}>
                    <span>Total Price:</span>
                    <span style={{fontWeight: 'bold', color: 'var(--accent)'}}>
                      ${(selectedEvent.price * tickets).toFixed(2)}
                    </span>
                  </div>
                </div>
                <button 
                  type="submit" 
                  className="btn" 
                  disabled={bookingStatus === 'loading'}
                >
                  {bookingStatus === 'loading' ? 'Processing...' : 'Confirm Booking'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default App;
