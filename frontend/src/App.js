import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './App.css';
import L from 'leaflet';
import Chatbot from './Chatbot';

// Fix for default icon issue with webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const specializationColors = {
  Orthopedic: '#4285F4', // Blue
  Sports: '#34A853', // Green
  Neurological: '#FBBC05', // Orange
  Pediatric: '#EA4335', // Red
  Geriatric: '#9C27B0', // Purple
};

const getIcon = (specialization) => {
  const color = specializationColors[specialization] || '#757575'; // Default gray
  return L.divIcon({
    html: `<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="${color}" stroke="white" stroke-width="2"/></svg>`,
    className: 'custom-div-icon',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

function App() {
  const [physiotherapists, setPhysiotherapists] = useState([]);
  const [filteredPhysios, setFilteredPhysios] = useState([]);
  const [specialization, setSpecialization] = useState('');
  const [rating, setRating] = useState(0);
  const [area, setArea] = useState('');
  const [theme, setTheme] = useState('light');
  const mapRef = useRef();
  const markersRef = useRef({});

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    fetch('http://localhost:5000/api/physiotherapists')
      .then(response => response.json())
      .then(data => {
        setPhysiotherapists(data);
        setFilteredPhysios(data);
      })
      .catch(error => console.error('Error fetching data:', error));
  }, []);

  useEffect(() => {
    let filtered = physiotherapists;

    if (specialization) {
      filtered = filtered.filter(p => p.Specialization.toLowerCase().includes(specialization.toLowerCase()));
    }

    if (rating > 0) {
      filtered = filtered.filter(p => p.Rating >= rating);
    }

    if (area) {
      filtered = filtered.filter(p => p.Address.toLowerCase().includes(area.toLowerCase()));
    }

    setFilteredPhysios(filtered);
  }, [specialization, rating, area, physiotherapists]);

  const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the earth in km
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return d;
  }

  const deg2rad = (deg) => {
    return deg * (Math.PI / 180)
  }

  const findNearest = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(position => {
      const { latitude, longitude } = position.coords;
      let nearestPhysio = null;
      let minDistance = Infinity;

      physiotherapists.forEach(physio => {
        const distance = getDistance(latitude, longitude, physio.Latitude, physio.Longitude);
        if (distance < minDistance) {
          minDistance = distance;
          nearestPhysio = physio;
        }
      });

      if (nearestPhysio) {
        const map = mapRef.current;
        map.flyTo([nearestPhysio.Latitude, nearestPhysio.Longitude], 15);
        const marker = markersRef.current[nearestPhysio.Name];
        if (marker) {
          marker.openPopup();
        }
      }
    }, () => {
      alert('Unable to retrieve your location');
    });
  };

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <div>
      <div className="filter-controls">
        <input
          type="text"
          placeholder="Filter by specialization"
          value={specialization}
          onChange={e => setSpecialization(e.target.value)}
        />
        <input
          type="text"
          placeholder="Filter by area"
          value={area}
          onChange={e => setArea(e.target.value)}
        />
        <select value={rating} onChange={e => setRating(parseFloat(e.target.value))}>
          <option value="0">Filter by rating</option>
          <option value="4">4+ stars</option>
          <option value="4.5">4.5+ stars</option>
          <option value="4.8">4.8+ stars</option>
        </select>
        <button onClick={findNearest}>
          Find Nearest
        </button>
        <button onClick={toggleTheme}>
          {theme === 'light' ? 'Dark' : 'Light'} Mode
        </button>
      </div>
      <MapContainer ref={mapRef} center={[19.0760, 72.8777]} zoom={12} style={{ height: "100vh", width: "100%" }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {filteredPhysios.map(physio => (
          <Marker
            key={physio.Name}
            position={[physio.Latitude, physio.Longitude]}
            icon={getIcon(physio.Specialization)}
            ref={el => markersRef.current[physio.Name] = el}
          >
            <Popup>
              <b>{physio.Name}</b><br />
              {physio.Clinic}<br />
              {physio.Address}<br />
              Contact: {physio.Contact}<br />
              Rating: {physio.Rating} stars<br />
              Experience: {physio.Experience} years<br />
              Specialization: {physio.Specialization}<br />
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${physio.Latitude},${physio.Longitude}`} target="_blank" rel="noopener noreferrer">
                Get Directions
              </a>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <Chatbot />
    </div>
  );
}

export default App;
