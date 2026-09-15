import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, WMSTileLayer, GeoJSON, LayersControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api';

export default function MapView() {
  const [geoData, setGeoData] = useState(null);
  
  useEffect(() => {
    api.get('/geodata/states').then(res => {
      setGeoData(res.data);
    });
  }, []);

  const onEachFeature = (feature, layer) => {
    if (feature.properties && feature.properties.name) {
      layer.bindPopup(
        `<div class="p-2">
          <strong class="text-navy">${feature.properties.name}</strong><br/>
          Click to drill down to district view.
        </div>`
      );
    }
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold font-serif text-navy">Geo-Visualization</h1>
        <p className="text-sm text-gray-500">Live API Integration: ISRO Bhuvan & DILRMP Proxy</p>
      </div>
      <div className="flex-1 bg-white p-2 rounded-xl shadow-sm border border-gray-100 overflow-hidden relative" style={{ minHeight: '600px' }}>
        {geoData ? (
          <MapContainer center={[22.5937, 78.9629]} zoom={4} style={{ height: '600px', width: '100%' }} className="rounded-lg z-0">
            <LayersControl position="topright">
              <LayersControl.BaseLayer name="OpenStreetMap (Standard)">
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
              </LayersControl.BaseLayer>

              <LayersControl.BaseLayer checked name="Clean Base (CartoDB)">
                <TileLayer
                  attribution='&copy; <a href="https://carto.com/">CartoDB</a>'
                  url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}.png"
                />
              </LayersControl.BaseLayer>
              
              <LayersControl.BaseLayer name="High-Res Satellite (Esri)">
                <TileLayer
                  attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                />
              </LayersControl.BaseLayer>

              {/* Bhuvan WMS (Kept as optional, but often blocks cloud/browser requests via CORS) */}
              <LayersControl.BaseLayer name="ISRO Bhuvan WMS (Unstable)">
                <WMSTileLayer
                  url="https://bhuvan-vec2.nrsc.gov.in/bhuvan/wms"
                  layers="india3"
                  format="image/png"
                  transparent={true}
                  version="1.1.1"
                  attribution='Live API Data &copy; ISRO Bhuvan'
                />
              </LayersControl.BaseLayer>
            </LayersControl>

            <GeoJSON 
              data={geoData} 
              onEachFeature={onEachFeature}
              style={() => ({
                color: '#C1694F',
                weight: 2,
                fillOpacity: 0.2,
              })}
            />
          </MapContainer>
        ) : (
          <div className="h-full flex items-center justify-center">Loading live map data...</div>
        )}
      </div>
    </div>
  );
}
