import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons in Leaflet
import icon from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";

// Fix the default icon issue
const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface Coordinates {
  lat: number;
  lng: number;
}

interface UniMapProps {
  coordinates?: Coordinates;
  className?: string;
  zoom?: number;
}

const UniMap: React.FC<UniMapProps> = ({ coordinates, className = "", zoom = 12 }) => {
  // Default coordinates (Palestine) if none provided
  const defaultCoordinates = { lat: 31.0, lng: 35.0 };
  const displayCoordinates = coordinates || defaultCoordinates;

  // Create a ref for the map container
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  // Initialize the map when the component mounts
  useEffect(() => {
    if (!mapRef.current) return;

    // Clean up any existing map
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
    }

    // Create a new map instance
    const map = L.map(mapRef.current).setView([displayCoordinates.lat, displayCoordinates.lng], zoom);

    // Add the tile layer (OpenStreetMap)
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    // Add a marker at the coordinates
    L.marker([displayCoordinates.lat, displayCoordinates.lng], { icon: DefaultIcon })
      .addTo(map)
      .bindPopup(`${displayCoordinates.lat.toFixed(6)}, ${displayCoordinates.lng.toFixed(6)}`)
      .openPopup();

    // Store the map instance for cleanup
    mapInstanceRef.current = map;

    // Clean up the map when the component unmounts
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [displayCoordinates.lat, displayCoordinates.lng, zoom]);

  return (
    <div className={className} style={{ minHeight: "300px", width: "100%", borderRadius: "0.5rem" }}>
      <div ref={mapRef} style={{ height: "100%", minHeight: "300px", width: "100%", zIndex: "10" }} />
    </div>
  );
};

export default UniMap;
