import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, WMSTileLayer, GeoJSON, LayersControl } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api';
import { Map, Layers, Navigation, Info } from 'lucide-react';

export default function MapView() {
  const [geoData, setGeoData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    api.get('/geodata/states').then(res => {
      setGeoData(res.data);
      setIsLoading(false);
    }).catch(() => {
      setIsLoading(false);
    });
  }, []);

  const onEachFeature = (feature, layer) => {
    if (feature.properties && feature.properties.name) {
      layer.bindPopup(
        `<div class="p-3 font-sans">
          <strong class="text-[14px] font-bold text-[#123F2C] tracking-wide uppercase">${feature.properties.name}</strong><br/>
          <span class="text-[#66756E] text-[12px] font-medium mt-1 inline-block">Click to drill down to district view</span>
        </div>`
      );
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F5F6F1]">
      {/* Header Area */}
      <header className="px-10 py-8 bg-white border-b border-[rgba(18,63,44,0.08)] flex justify-between items-center shrink-0 shadow-sm z-10 relative">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-[14px] bg-[#EEF3EE] text-[#2E7D5B] flex items-center justify-center border border-[rgba(18,63,44,0.06)] shadow-sm">
            <Map size={24} strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="text-[28px] font-bold font-serif text-[#123F2C] tracking-tight">Geo-Visualization</h1>
            <div className="flex items-center gap-2 mt-1 text-[#66756E]">
              <span className="w-2 h-2 rounded-full bg-[#A9C96B] animate-pulse"></span>
              <p className="text-[13px] font-semibold uppercase tracking-wider">Live API: ISRO Bhuvan & DILRMP Proxy</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="p-8 flex-1 animate-fade-in-up">
        
        <div className="bg-white rounded-[24px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-[rgba(18,63,44,0.08)] overflow-hidden relative flex flex-col h-full min-h-[500px]">
          
          {isLoading ? (
            <div className="flex-1 flex flex-col items-center justify-center text-[#8B9791] font-medium gap-4 bg-[#F8FAF9]">
              <svg className="animate-spin h-8 w-8 text-[#2E7D5B]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              <p className="tracking-wide text-[14px]">Initializing Geospatial Layers...</p>
            </div>
          ) : geoData ? (
            <div className="flex-1 relative z-0">
              <MapContainer center={[22.5937, 78.9629]} zoom={4} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                <LayersControl position="topright">
                  <LayersControl.BaseLayer name="Clean Base (CartoDB)">
                    <TileLayer
                      attribution='&copy; <a href="https://carto.com/">CartoDB</a>'
                      url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    />
                  </LayersControl.BaseLayer>
                  <LayersControl.BaseLayer checked name="OpenStreetMap (Standard)">
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                  </LayersControl.BaseLayer>
                  
                  <LayersControl.BaseLayer name="High-Res Satellite (Esri)">
                    <TileLayer
                      attribution='Tiles &copy; Esri &mdash; Source: Esri'
                      url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                    />
                  </LayersControl.BaseLayer>

                  <LayersControl.BaseLayer name="ISRO Bhuvan (Live WMS)">
                    <WMSTileLayer
                      url="https://bhuvan-vec2.nrsc.gov.in/bhuvan/wms"
                      layers="india3"
                      format="image/png"
                      transparent={true}
                      version="1.1.1"
                      attribution='Live Data &copy; ISRO Bhuvan'
                    />
                  </LayersControl.BaseLayer>
                </LayersControl>

                <GeoJSON 
                  data={geoData} 
                  onEachFeature={onEachFeature}
                  style={() => ({
                    color: '#2E7D5B',
                    weight: 1.5,
                    fillOpacity: 0.1,
                    fillColor: '#76A889'
                  })}
                />
              </MapContainer>

              {/* Floating UI overlay for map */}
              <div className="absolute bottom-6 left-6 z-[1000] bg-white/90 backdrop-blur-md rounded-[16px] p-4 shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-[rgba(18,63,44,0.1)] w-64 pointer-events-none">
                <div className="flex items-center gap-2 mb-2">
                  <Info size={16} className="text-[#2E7D5B]" />
                  <h4 className="text-[13px] font-bold text-[#123F2C] uppercase tracking-wider">Map Legend</h4>
                </div>
                <div className="flex items-center gap-2 mt-3">
                  <div className="w-4 h-4 bg-[#76A889]/20 border border-[#2E7D5B] rounded-sm"></div>
                  <span className="text-[12px] font-semibold text-[#66756E]">State Boundaries</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-[#8B9791] font-medium flex-col gap-4">
              <Map size={48} className="opacity-20" />
              Unable to load geospatial data.
              <button onClick={() => window.location.reload()} className="mt-2 px-4 py-2 bg-[#2E7D5B] text-white rounded-lg text-sm font-semibold hover:bg-[#123F2C] transition-colors">
                Retry Connection
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Required for Leaflet Zoom controls to appear nicely if we ever add them back, currently hidden by zoomControl={false} for a cleaner look, but let's keep it functional if the user scrolls/drags */}
      <style>{`
        .leaflet-control-layers {
          border: none !important;
          border-radius: 12px !important;
          box-shadow: 0 4px 20px rgba(0,0,0,0.1) !important;
          overflow: hidden;
        }
        .leaflet-control-layers-toggle {
          width: 44px !important;
          height: 44px !important;
          background-position: center !important;
        }
        .leaflet-control-layers-expanded {
          padding: 16px !important;
          background-color: rgba(255, 255, 255, 0.95) !important;
          backdrop-filter: blur(8px) !important;
          color: #123F2C !important;
          font-family: 'Inter', sans-serif !important;
          font-weight: 500 !important;
          font-size: 13px !important;
        }
      `}</style>
    </div>
  );
}
