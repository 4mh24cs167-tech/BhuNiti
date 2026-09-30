import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, WMSTileLayer, GeoJSON, LayersControl, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api';
import { Search, Map as MapIcon, Layers, Maximize, Crosshair, CheckCircle, AlertCircle, Clock, ChevronRight, MapPin, Eye, FileText, ChevronDown, User } from 'lucide-react';

// Custom component to handle map flying
function MapController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, zoom, {
        duration: 1.5,
        easeLinearity: 0.25
      });
    }
  }, [center, zoom, map]);
  return null;
}

export default function MapView() {
  const [geoData, setGeoData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [tehsil, setTehsil] = useState('');
  const [village, setVillage] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [selectedParcel, setSelectedParcel] = useState(null);
  const [mapCenter, setMapCenter] = useState([22.5937, 78.9629]);
  const [mapZoom, setMapZoom] = useState(4.5);

  // Mock data for the Cadastral Roster since backend only provides states right now
  const mockParcels = [
    { id: '1024', khasra: '412/1', owner: 'Rahul Sharma', status: 'Verified', area: '1.2 Acres', lat: 28.6139, lng: 77.2090 },
    { id: '1025', khasra: '412/2', owner: 'Sunita Devi', status: 'Verified', area: '0.8 Acres', lat: 28.6145, lng: 77.2085 },
    { id: '1026', khasra: '413', owner: 'Rajesh Kumar', status: 'Under Mutation', area: '2.46 Acres', lat: 28.6150, lng: 77.2100 },
    { id: '1027', khasra: '414', owner: 'Disputed Record', status: 'Disputed', area: '3.1 Acres', lat: 28.6130, lng: 77.2110 }
  ];

  useEffect(() => {
    // Fetch state boundary data (existing backend functionality)
    api.get('/geodata/states').then(res => {
      setGeoData(res.data);
      setIsLoading(false);
    }).catch(() => {
      setIsLoading(false);
    });
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setIsSearching(true);
    
    // Simulate search delay
    setTimeout(() => {
      setIsSearching(false);
      // If they searched something specific, just pick the first mock parcel to demonstrate interaction
      if (searchQuery || tehsil || village) {
        handleParcelSelect(mockParcels[0]);
      }
    }, 800);
  };

  const handleParcelSelect = (parcel) => {
    setSelectedParcel(parcel);
    setMapCenter([parcel.lat, parcel.lng]);
    setMapZoom(16); // Zoom in close for parcel view
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Verified': return 'text-[#2E7D5B] bg-[#2E7D5B]/10 border-[#2E7D5B]/20';
      case 'Under Mutation': return 'text-[#D97706] bg-[#D97706]/10 border-[#D97706]/20';
      case 'Disputed': return 'text-[#DC2626] bg-[#DC2626]/10 border-[#DC2626]/20';
      default: return 'text-[#66756E] bg-[#EEF3EE] border-[#rgba(18,63,44,0.1)]';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Verified': return <CheckCircle size={14} className="text-[#2E7D5B]" />;
      case 'Under Mutation': return <Clock size={14} className="text-[#D97706]" />;
      case 'Disputed': return <AlertCircle size={14} className="text-[#DC2626]" />;
      default: return null;
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F5F6F1] overflow-hidden relative">
      
      {/* Top Application Header */}
      <header className="h-[72px] bg-white border-b border-[rgba(18,63,44,0.08)] flex items-center justify-between px-6 shadow-sm z-20 shrink-0">
        <div className="flex items-center gap-4 flex-1">
          {/* Breadcrumb */}
          <div className="hidden md:flex flex-col">
            <div className="flex items-center gap-2 text-[12px] font-bold text-[#8B9791] uppercase tracking-wider mb-0.5">
              <span>Revenue Officer</span>
              <ChevronRight size={12} />
              <span className="text-[#2E7D5B]">GIS Explorer & 360° Inspection</span>
            </div>
            <h1 className="text-[20px] font-serif font-bold text-[#123F2C] leading-none">GIS Parcel Explorer</h1>
          </div>
        </div>

        {/* Global Header Search */}
        <div className="flex-1 max-w-xl mx-4">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B9791] group-focus-within:text-[#2E7D5B] transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search ULPIN / Survey No..." 
              className="w-full bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] rounded-[10px] py-2 pl-10 pr-4 text-[14px] text-[#123F2C] font-medium focus:outline-none focus:ring-2 focus:ring-[#76A889]/50 focus:bg-white transition-all shadow-inner"
            />
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-6 flex-1 justify-end">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-[#EEF3EE] rounded-full border border-[rgba(18,63,44,0.06)]">
            <span className="w-2 h-2 rounded-full bg-[#A9C96B] animate-pulse"></span>
            <span className="text-[11px] font-bold text-[#123F2C] uppercase tracking-wider">PostGIS Connected</span>
          </div>
        </div>
      </header>

      {/* Main Workspace (Map + Left Panel) */}
      <div className="flex-1 relative flex">
        
        {/* LEFT PANEL: Spatial Land Search */}
        <div className="w-[380px] bg-white/95 backdrop-blur-xl border-r border-[rgba(18,63,44,0.1)] shadow-[10px_0_30px_rgba(0,0,0,0.05)] z-20 flex flex-col h-full absolute left-0 top-0 lg:relative transition-transform duration-300">
          
          <div className="p-6 border-b border-[rgba(18,63,44,0.08)]">
            <h2 className="text-[18px] font-bold text-[#123F2C] mb-1">Spatial Land Search</h2>
            <p className="text-[13px] font-medium text-[#66756E] mb-6">Query cadastral parcels by ULPIN / Khasra</p>

            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-[#8B9791] uppercase tracking-wider mb-1.5">Universal Land PIN (ULPIN) / Khasra</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B9791]" size={16} />
                  <input 
                    type="text" 
                    placeholder="e.g. 1024, 412/1, P-1026"
                    className="w-full bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] rounded-[10px] py-2.5 pl-9 pr-4 text-[14px] text-[#123F2C] font-medium focus:outline-none focus:ring-2 focus:ring-[#76A889]/50 focus:bg-white transition-all shadow-inner"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#8B9791] uppercase tracking-wider mb-1.5">Tehsil</label>
                  <div className="relative">
                    <select 
                      className="w-full appearance-none bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] rounded-[10px] py-2.5 pl-3 pr-8 text-[13px] text-[#123F2C] font-semibold focus:outline-none focus:ring-2 focus:ring-[#76A889]/50 cursor-pointer shadow-inner"
                      value={tehsil}
                      onChange={(e) => setTehsil(e.target.value)}
                    >
                      <option value="">Select Tehsil</option>
                      <option value="modinagar">Modinagar</option>
                      <option value="ghaziabad">Ghaziabad</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B9791] pointer-events-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#8B9791] uppercase tracking-wider mb-1.5">Village</label>
                  <div className="relative">
                    <select 
                      className="w-full appearance-none bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] rounded-[10px] py-2.5 pl-3 pr-8 text-[13px] text-[#123F2C] font-semibold focus:outline-none focus:ring-2 focus:ring-[#76A889]/50 cursor-pointer shadow-inner"
                      value={village}
                      onChange={(e) => setVillage(e.target.value)}
                    >
                      <option value="">Select Village</option>
                      <option value="sikandrabad">Sikandrabad</option>
                      <option value="bhojpur">Bhojpur</option>
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B9791] pointer-events-none" />
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                disabled={isSearching}
                className="w-full bg-[#123F2C] text-white py-3 rounded-[10px] font-bold text-[14px] shadow-md hover:bg-[#0B2E21] hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-70 flex justify-center items-center mt-2"
              >
                {isSearching ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Searching...
                  </span>
                ) : 'Search Parcel'}
              </button>
            </form>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-[#FDFDFD]">
            <h3 className="text-[12px] font-bold text-[#8B9791] uppercase tracking-wider mb-4">Quick Cadastral Roster</h3>
            
            <div className="space-y-3">
              {mockParcels.map(parcel => (
                <div 
                  key={parcel.id} 
                  onClick={() => handleParcelSelect(parcel)}
                  className={`p-4 rounded-[14px] border cursor-pointer transition-all ${
                    selectedParcel?.id === parcel.id 
                      ? 'bg-[#EEF3EE] border-[#76A889] shadow-[0_4px_12px_rgba(46,125,91,0.1)]' 
                      : 'bg-white border-[rgba(18,63,44,0.08)] shadow-sm hover:border-[#76A889]/50 hover:shadow-md'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="text-[14px] font-bold text-[#123F2C] flex items-center gap-1.5">
                      <MapPin size={14} className={selectedParcel?.id === parcel.id ? 'text-[#2E7D5B]' : 'text-[#8B9791]'} />
                      K. {parcel.khasra} • {parcel.id}
                    </h4>
                    <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(parcel.status)}`}>
                      {getStatusIcon(parcel.status)}
                      {parcel.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-[13px] font-semibold text-[#66756E] flex items-center gap-1.5">
                      <User size={12} /> {parcel.owner}
                    </p>
                    <p className="text-[11px] font-bold text-[#8B9791]">{parcel.area}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 bg-white border-t border-[rgba(18,63,44,0.08)] flex items-center justify-center gap-2 text-[#8B9791] text-[12px] font-medium">
            <Crosshair size={14} className="text-[#2E7D5B]" />
            Tap any parcel polygon to open 360° ground inspection
          </div>
        </div>

        {/* RIGHT PANEL: Full Bleed Map */}
        <div className="flex-1 relative z-10 bg-[#E5ECE8]">
          {isLoading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-[1000] bg-[#F5F6F1]">
               <svg className="animate-spin h-10 w-10 text-[#2E7D5B] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
               <p className="text-[#123F2C] font-bold text-[16px]">Initializing GIS Engine...</p>
            </div>
          ) : (
            <MapContainer 
              center={mapCenter} 
              zoom={mapZoom} 
              style={{ height: '100%', width: '100%' }} 
              zoomControl={false}
              className="z-0"
            >
              <MapController center={mapCenter} zoom={mapZoom} />
              
              {/* Premium Top-Left Zoom Controls */}
              <div className="absolute top-6 left-6 z-[1000] flex flex-col gap-2">
                <ZoomControl position="topleft" />
              </div>

              <LayersControl position="topright">
                <LayersControl.BaseLayer checked name="Satellite High-Res (Esri)">
                  <TileLayer
                    attribution='Tiles &copy; Esri &mdash; Source: Esri'
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                  />
                </LayersControl.BaseLayer>
                
                <LayersControl.BaseLayer name="Street Base (OSM)">
                  <TileLayer
                    attribution='&copy; OpenStreetMap'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                </LayersControl.BaseLayer>

                <LayersControl.BaseLayer name="ISRO Bhuvan Terrain">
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

              {/* Render State Boundaries from actual GeoJSON API if available */}
              {geoData && (
                <GeoJSON 
                  data={geoData} 
                  style={() => ({
                    color: '#A9C96B',
                    weight: 1,
                    fillOpacity: 0.05,
                  })}
                  onEachFeature={(feature, layer) => {
                    layer.bindTooltip(feature.properties.name, {
                      permanent: false,
                      direction: 'center',
                      className: 'bg-black/50 text-white border-none shadow-none text-xs font-bold'
                    });
                  }}
                />
              )}

              {/* Render Selected Parcel Polygon Mock (since real parcel geojson isn't provided by backend yet) */}
              {selectedParcel && (
                <GeoJSON 
                  key={selectedParcel.id} // force re-render when selection changes
                  data={{
                    type: "Feature",
                    properties: selectedParcel,
                    geometry: {
                      type: "Polygon",
                      coordinates: [[
                        [selectedParcel.lng - 0.001, selectedParcel.lat - 0.001],
                        [selectedParcel.lng + 0.001, selectedParcel.lat - 0.001],
                        [selectedParcel.lng + 0.001, selectedParcel.lat + 0.001],
                        [selectedParcel.lng - 0.001, selectedParcel.lat + 0.001],
                        [selectedParcel.lng - 0.001, selectedParcel.lat - 0.001]
                      ]]
                    }
                  }}
                  style={() => ({
                    color: selectedParcel.status === 'Disputed' ? '#DC2626' : '#2E7D5B',
                    weight: 3,
                    fillColor: selectedParcel.status === 'Disputed' ? '#DC2626' : '#A9C96B',
                    fillOpacity: 0.3,
                  })}
                />
              )}
            </MapContainer>
          )}

          {/* Floating Selected Parcel Detail Panel */}
          {selectedParcel && (
            <div className="absolute top-6 left-[70px] z-[1000] bg-[rgba(255,255,255,0.95)] backdrop-blur-md rounded-[16px] shadow-[0_10px_30px_rgba(18,63,44,0.15)] border border-[rgba(18,63,44,0.1)] w-80 p-5 animate-fade-in-up">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-[10px] font-bold text-[#8B9791] uppercase tracking-wider mb-1 block">Selected Parcel</span>
                  <h3 className="text-[18px] font-bold text-[#123F2C] leading-none">Khasra {selectedParcel.khasra}</h3>
                </div>
                <button onClick={() => setSelectedParcel(null)} className="text-[#8B9791] hover:text-[#123F2C] transition-colors" aria-label="Close panel">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              <div className="space-y-3 mb-5">
                <div className="flex justify-between border-b border-[rgba(18,63,44,0.06)] pb-2">
                  <span className="text-[12px] font-bold text-[#8B9791] uppercase">Survey No.</span>
                  <span className="text-[13px] font-semibold text-[#123F2C]">{selectedParcel.id}</span>
                </div>
                <div className="flex justify-between border-b border-[rgba(18,63,44,0.06)] pb-2">
                  <span className="text-[12px] font-bold text-[#8B9791] uppercase">Owner</span>
                  <span className="text-[13px] font-semibold text-[#123F2C]">{selectedParcel.owner}</span>
                </div>
                <div className="flex justify-between border-b border-[rgba(18,63,44,0.06)] pb-2">
                  <span className="text-[12px] font-bold text-[#8B9791] uppercase">Area</span>
                  <span className="text-[13px] font-semibold text-[#123F2C]">{selectedParcel.area}</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="text-[12px] font-bold text-[#8B9791] uppercase">Status</span>
                  <span className={`text-[12px] font-bold uppercase tracking-wider ${
                    selectedParcel.status === 'Verified' ? 'text-[#2E7D5B]' : 
                    selectedParcel.status === 'Disputed' ? 'text-[#DC2626]' : 'text-[#D97706]'
                  }`}>
                    {selectedParcel.status}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button className="w-full bg-[#123F2C] text-white py-2.5 rounded-[10px] text-[13px] font-bold flex items-center justify-center gap-2 hover:bg-[#0B2E21] transition-colors shadow-md">
                  <Eye size={16} /> 360° Ground Inspection
                </button>
                <button className="w-full bg-white text-[#123F2C] border border-[rgba(18,63,44,0.15)] py-2.5 rounded-[10px] text-[13px] font-bold flex items-center justify-center gap-2 hover:bg-[#F5F6F1] transition-colors">
                  <FileText size={16} /> View Land Record
                </button>
              </div>
            </div>
          )}

          {/* Map Legend */}
          <div className="absolute bottom-6 right-6 z-[1000] bg-[rgba(255,255,255,0.95)] backdrop-blur-md rounded-[12px] shadow-[0_4px_15px_rgba(0,0,0,0.1)] border border-[rgba(18,63,44,0.1)] p-3 pointer-events-none">
            <h4 className="text-[10px] font-bold text-[#123F2C] uppercase tracking-wider mb-2 border-b border-[rgba(18,63,44,0.06)] pb-1">BHŪ-NAKSHA LEGEND</h4>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-[#A9C96B]/30 border border-[#2E7D5B] rounded-sm"></div>
                <span className="text-[11px] font-semibold text-[#66756E]">Verified Parcel</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-[#D97706]/20 border border-[#D97706] rounded-sm"></div>
                <span className="text-[11px] font-semibold text-[#66756E]">Under Mutation</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-[#DC2626]/20 border border-[#DC2626] rounded-sm"></div>
                <span className="text-[11px] font-semibold text-[#66756E]">Boundary Dispute</span>
              </div>
            </div>
          </div>
          
        </div>
      </div>
      
      <style>{`
        /* Leaflet overrides for a premium UI */
        .leaflet-control-zoom {
          border: none !important;
          box-shadow: 0 4px 15px rgba(0,0,0,0.1) !important;
          border-radius: 12px !important;
          overflow: hidden;
        }
        .leaflet-control-zoom-in, .leaflet-control-zoom-out {
          background-color: rgba(255, 255, 255, 0.95) !important;
          color: #123F2C !important;
          border-color: rgba(18,63,44,0.08) !important;
          width: 36px !important;
          height: 36px !important;
          line-height: 36px !important;
          font-size: 16px !important;
          transition: background-color 0.2s;
        }
        .leaflet-control-zoom-in:hover, .leaflet-control-zoom-out:hover {
          background-color: #F5F6F1 !important;
        }
        .leaflet-control-layers {
          border: none !important;
          border-radius: 12px !important;
          box-shadow: 0 4px 15px rgba(0,0,0,0.1) !important;
          overflow: hidden;
        }
        .leaflet-control-layers-toggle {
          width: 44px !important;
          height: 44px !important;
        }
        .leaflet-control-layers-expanded {
          padding: 16px !important;
          background-color: rgba(255, 255, 255, 0.95) !important;
          backdrop-filter: blur(8px) !important;
          color: #123F2C !important;
          font-family: 'Inter', sans-serif !important;
          font-weight: 600 !important;
          font-size: 13px !important;
          border: 1px solid rgba(18,63,44,0.1) !important;
        }
      `}</style>
    </div>
  );
}
