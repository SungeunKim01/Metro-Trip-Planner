/* eslint-disable no-inline-comments */
import { 
  MapContainer, 
  TileLayer
} from 'react-leaflet';
import MetroMarkers from './MetroMarkers';
import 'leaflet/dist/leaflet.css';
import './Map.css';

// See https://www.youtube.com/watch?v=jD6813wGdBA if you want to customize the map
// further (optional)

export default function MapExample({
  markers = [],
  popup = null,
  markerClick = () => {},
  polylinePositions = null,
  line = '2', // default to orange line if not provided
}) {
  const attribution =
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  const tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
  
  return (
    <div className="ui-container">
      {/* See leaflet-container CSS class */}
      <MapContainer
        center={[45.5, -73.6]}
        zoom={12}
        zoomControl={true}
        updateWhenZooming={false}
        updateWhenIdle={true}
        preferCanvas={true}
        minZoom={10}
        maxZoom={16}
      >
        <TileLayer
          attribution={attribution}
          url={tileUrl}
        />
        <MetroMarkers
          markers={markers}
          popup={popup}
          markerClick={markerClick}
          polylinePositions={polylinePositions}
          line={line}
        />
      </MapContainer>
    </div>
  );
}