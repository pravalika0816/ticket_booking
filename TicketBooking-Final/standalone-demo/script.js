const DUMMY_EVENTS = [
    // Tamil Nadu
    { id: 1, title: 'Chennai Super Kings Fan Fest', location: 'Chennai', eventDate: '2026-05-15T18:00:00', price: 500, available: 200, lat: 13.0628, lon: 80.2793, img: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&q=80&w=1000' },
    { id: 2, title: 'Coimbatore Tech Expo', location: 'Coimbatore', eventDate: '2026-06-10T09:00:00', price: 300, available: 50, lat: 11.0368, lon: 77.0358, img: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1000' },
    { id: 3, title: 'Madurai Cultural Fest', location: 'Madurai', eventDate: '2026-07-20T18:30:00', price: 150, available: 500, lat: 9.9329, lon: 78.1348, img: 'https://images.unsplash.com/photo-1621508654686-809f23ef07a9?auto=format&fit=crop&q=80&w=1000' },
    { id: 4, title: 'Trichy Indie Music', location: 'Trichy', eventDate: '2026-08-05T19:00:00', price: 200, available: 0, lat: 10.8050, lon: 78.6856, img: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80&w=1000' },
    // Maharashtra
    { id: 5, title: 'Mumbai Film Festival', location: 'Mumbai', eventDate: '2026-09-12T17:00:00', price: 850, available: 120, lat: 19.0760, lon: 72.8777, img: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&q=80&w=1000' },
    { id: 6, title: 'Pune Startup Summit', location: 'Pune', eventDate: '2026-10-05T10:00:00', price: 400, available: 80, lat: 18.5204, lon: 73.8567, img: 'https://images.unsplash.com/photo-1559136555-e47854eb130f?auto=format&fit=crop&q=80&w=1000' },
    // Karnataka
    { id: 7, title: 'Bangalore AI Con', location: 'Bangalore', eventDate: '2026-11-20T09:30:00', price: 1200, available: 300, lat: 12.9716, lon: 77.5946, img: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=1000' },
    { id: 8, title: 'Mysore Dasara Walk', location: 'Mysore', eventDate: '2026-10-15T16:00:00', price: 100, available: 500, lat: 12.2958, lon: 76.6394, img: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&q=80&w=1000' },
    // Delhi
    { id: 9, title: 'Delhi Food Marathon', location: 'New Delhi', eventDate: '2026-12-01T11:00:00', price: 250, available: 1500, lat: 28.6139, lon: 77.2090, img: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80&w=1000' },
];

let selectedEvent = null;
let myBookings = []; // Array to store user's booked events

// Haversine Formula for Distance Calculation (Simulating Backend Logic in JS)
function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2)*Math.sin(dLat/2) + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLon/2)*Math.sin(dLon/2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

function renderEvents(gridId, events, showDistance = false) {
    const container = document.getElementById(gridId);
    container.innerHTML = '';
    
    events.forEach(evt => {
        const card = document.createElement('div');
        card.className = `event-card ${showDistance ? 'highlight-card' : ''}`;
        
        let distanceHtml = '';
        if (showDistance && evt.distance) {
            distanceHtml = `<div class="distance-badge">${evt.distance.toFixed(1)} km away</div>`;
        }

        const dateStr = new Date(evt.eventDate).toLocaleDateString();
        const btnText = evt.available > 0 ? (showDistance ? 'Book Fast!' : 'Book Now') : 'Sold Out';
        const disabled = evt.available > 0 ? '' : 'disabled';

        card.innerHTML = `
            ${distanceHtml}
            <img src="${evt.img}" class="event-image">
            <div class="event-content">
                <h3 class="event-title">${evt.title}</h3>
                <div class="event-meta">
                    <span>${dateStr}</span>
                    <span>${evt.location}</span>
                </div>
                <p class="event-meta">Available: ${evt.available} tickets</p>
                <div class="event-price">₹${evt.price}</div>
                <button class="btn" onclick="openModal(${evt.id})" ${disabled}>${btnText}</button>
            </div>
        `;
        container.appendChild(card);
    });
}

// Filtering By Selected Location
function filterByLocation() {
    const selector = document.getElementById('locationSelector').value;
    if (selector === 'ALL') {
        renderEvents('allEventsGrid', DUMMY_EVENTS);
    } else {
        const filtered = DUMMY_EVENTS.filter(e => e.location.toLowerCase() === selector.toLowerCase());
        renderEvents('allEventsGrid', filtered);
    }
}

function init() {
    filterByLocation(); // Render initially based on dropdown (ALL)
    renderMyBookings(); // Render any existing bookings
    
    // Simulate Geo Location Permission and Fetch
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const lat = pos.coords.latitude;
                const lon = pos.coords.longitude;
                document.getElementById('geoStatus').style.display = 'none';
                document.getElementById('geoEventsGrid').style.display = 'grid';
                
                // Calculate distances logic 
                const sorted = DUMMY_EVENTS.map(e => ({...e, distance: getDistance(lat, lon, e.lat, e.lon)}))
                                           .sort((a,b) => a.distance - b.distance)
                                           .slice(0, 3);
                renderEvents('geoEventsGrid', sorted, true);
            },
            () => {
                document.getElementById('geoStatus').innerText = "Location disabled. Cannot show nearby recommendations.";
            }
        );
    }
}

// Modal Logic
function openModal(id) {
    selectedEvent = DUMMY_EVENTS.find(e => e.id === id);
    document.getElementById('bookingModal').style.display = 'flex';
    document.getElementById('modalEventTitle').innerText = 'Book Tickets for ' + selectedEvent.title;
    document.getElementById('ticketCount').max = selectedEvent.available;
    document.getElementById('ticketCount').value = 1;
    document.getElementById('bookingResult').style.display = 'none';
    document.getElementById('bookingForm').style.display = 'block';
    updateTotal();
}

function closeModal() {
    document.getElementById('bookingModal').style.display = 'none';
    selectedEvent = null;
}

function updateTotal() {
    const val = parseInt(document.getElementById('ticketCount').value);
    const total = val * selectedEvent.price;
    document.getElementById('totalPrice').innerText = '₹' + total.toFixed(2);
}

function handleBook(e) {
    e.preventDefault();
    document.getElementById('confirmBtn').innerText = 'Processing...';
    
    // Simulate Backend API Call
    setTimeout(() => {
        // Capture Form Data
        const name = document.getElementById('userName').value;
        const email = document.getElementById('userEmail').value;
        const count = parseInt(document.getElementById('ticketCount').value);
        const total = (count * selectedEvent.price).toFixed(2);
        
        // Decrease Availability Locally
        const eventRef = DUMMY_EVENTS.find(ev => ev.id === selectedEvent.id);
        eventRef.available -= count;
        
        // Add to My Bookings
        myBookings.push({
            bookingId: 'TKT-' + Math.floor(Math.random() * 10000),
            event: selectedEvent,
            name, email, count, total,
            dateBooked: new Date()
        });
        
        document.getElementById('bookingForm').style.display = 'none';
        document.getElementById('bookingResult').style.display = 'block';
        document.getElementById('confirmBtn').innerText = 'Confirm Booking';
        
        // Refresh grids
        renderEvents('geoEventsGrid', document.getElementById('geoEventsGrid').events || []); 
        filterByLocation(); 
        renderMyBookings();
        
        setTimeout(() => closeModal(), 2000);
    }, 1500);
}

function renderMyBookings() {
    if (myBookings.length === 0) return;
    
    document.getElementById('myBookingsSection').style.display = 'block';
    const container = document.getElementById('myBookingsGrid');
    container.innerHTML = '';
    
    myBookings.forEach(booking => {
        const card = document.createElement('div');
        card.className = 'event-card highlight-card';
        card.style.borderColor = 'rgba(35, 134, 54, 0.4)'; // Green tint for booked
        card.style.boxShadow = '0 0 20px rgba(35, 134, 54, 0.1)';
        
        const dateStr = new Date(booking.event.eventDate).toLocaleDateString();
        
        card.innerHTML = `
            <div class="distance-badge" style="background: var(--success); color: white; border-color: transparent;">Booked</div>
            <div class="event-content" style="padding-top: 2.5rem;">
                <h3 class="event-title">${booking.event.title}</h3>
                <div class="event-meta">
                    <span>${dateStr}</span>
                    <span>${booking.event.location}</span>
                </div>
                <hr style="border-color: rgba(255,255,255,0.1); margin: 1rem 0;">
                <p style="margin:0; color:var(--text-secondary); font-size: 0.9rem;">Ticket ID: <span style="color:white">${booking.bookingId}</span></p>
                <p style="margin:0; color:var(--text-secondary); font-size: 0.9rem;">Name: <span style="color:white">${booking.name}</span></p>
                <p style="margin:0; color:var(--text-secondary); font-size: 0.9rem;">Tickets: <span style="color:white">${booking.count}</span></p>
                <div class="event-price" style="margin-top:0.5rem; text-align:right;">Paid: ₹${booking.total}</div>
            </div>
        `;
        container.appendChild(card);
    });
}

// Close modal when clicking outside
document.getElementById('bookingModal').addEventListener('click', () => closeModal());

init();
