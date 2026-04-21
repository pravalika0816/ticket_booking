import React, { useState, useEffect } from 'react';
import '../index.css';

const API_BASE_URL = 'http://localhost:8080/api';

const GeoRecommendations = ({ openModal }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [status, setStatus] = useState('Checking your location...');
  const [locationStatus, setLocationStatus] = useState('pending'); // pending, granted, denied, error

  useEffect(() => {
    if (!navigator.geolocation) {
      setStatus('Geolocation is not supported by your browser');
      setLocationStatus('error');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationStatus('granted');
        fetchRecommendations(position.coords.latitude, position.coords.longitude);
      },
      (error) => {
        setLocationStatus('denied');
        if (error.code === error.PERMISSION_DENIED) {
           setStatus('Location access denied. We cannot recommend nearby events.');
        } else {
           setStatus('Unable to retrieve your location for recommendations.');
        }
      }
    );
  }, []);

  const fetchRecommendations = async (lat, lon) => {
    try {
      setStatus('Finding events near you in Tamil Nadu...');
      const response = await fetch(`${API_BASE_URL}/events/recommendations?lat=${lat}&lon=${lon}`);
      if (!response.ok) throw new Error('Failed to fetch recommendations');
      const data = await response.json();
      setRecommendations(data.slice(0, 3)); // Show top 3 nearest
      setStatus('success');
    } catch (err) {
      setStatus(`Error: ${err.message}`);
      setLocationStatus('error');
    }
  };

  if (locationStatus === 'denied' || locationStatus === 'error') {
    return (
      <div className="geo-container" style={{ textAlign: 'center', padding: '2rem', border: '1px dashed rgba(255,255,255,0.2)', borderRadius: '16px', margin: '2rem 0' }}>
         <p style={{ color: 'var(--text-secondary)' }}>{status}</p>
      </div>
    );
  }

  if (status !== 'success') {
    return (
      <div className="geo-container" style={{ textAlign: 'center', padding: '2rem' }}>
        <p className="pulse-text">{status}</p>
      </div>
    );
  }

  return (
    <div className="geo-section" style={{ marginBottom: '4rem' }}>
      <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent)' }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
           <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
           <circle cx="12" cy="10" r="3"></circle>
        </svg>
        Smart Recommendations Nearby
      </h2>
      
      <div className="event-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
        {recommendations.map((item) => (
          <div key={item.event.id} className="event-card highlight-card">
            <div className="distance-badge">
               {item.distanceKm.toFixed(1)} km away
            </div>
            <img 
              src={item.event.imageUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1000'} 
              alt={item.event.title} 
              className="event-image"
            />
            <div className="event-content">
              <h3 className="event-title">{item.event.title}</h3>
              <div className="event-meta">
                <span>{new Date(item.event.eventDate).toLocaleDateString()}</span>
                <span>{item.event.location}</span>
              </div>
              <p className="event-meta">Available: {item.event.availableTickets} tickets</p>
              <div className="event-price">${item.event.price}</div>
              
              <button 
                className="btn" 
                onClick={() => openModal(item.event)}
                disabled={item.event.availableTickets <= 0}
              >
                {item.event.availableTickets > 0 ? 'Book Fast!' : 'Sold Out'}
              </button>
            </div>
          </div>
        ))}
        {recommendations.length === 0 && <p>No events found nearby.</p>}
      </div>
    </div>
  );
};

export default GeoRecommendations;
