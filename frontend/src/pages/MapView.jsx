import { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, WMSTileLayer, GeoJSON, LayersControl, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api';
import { Search, Map as MapIcon, Layers, Maximize, Crosshair, CheckCircle, AlertCircle, Clock, ChevronRight, MapPin, Eye, FileText, ChevronDown, User, Navigation } from 'lucide-react';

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

// ----------------------------------------------------------------------
// DATA MOCKS (Abstracted for future API integration)
// ----------------------------------------------------------------------

const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", 
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", 
  "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", 
  "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", 
  "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", 
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", 
  "Uttarakhand", "West Bengal"
];

// Mock data service adapter
const DataService = {
  getDistricts: (state) => {
    if (!state) return [];
    if (state === "Karnataka") return ["Bengaluru Urban", "Bengaluru Rural", "Mysuru", "Mandya", "Tumakuru", "Belagavi"];
    if (state === "Uttar Pradesh") return ["Ghaziabad", "Lucknow", "Gautam Buddha Nagar", "Agra", "Kanpur Nagar", "Varanasi"];
    if (state === "Maharashtra") return ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane"];
    return [`${state} District 1`, `${state} District 2`, `${state} District 3`];
  },
  getSubDistricts: (district) => {
    if (!district) return [];
    if (district === "Ghaziabad") return ["Ghaziabad", "Modinagar", "Loni"];
    if (district === "Bengaluru Urban") return ["Bengaluru North", "Bengaluru South", "Bengaluru East", "Yelahanka", "Anekal"];
    if (district === "Pune") return ["Haveli", "Pune City", "Baramati", "Shirur"];
    return [`${district} Sub-Division 1`, `${district} Sub-Division 2`];
  },
  getVillages: (subDistrict) => {
    if (!subDistrict) return [];
    if (subDistrict === "Modinagar") return ["Sikandrabad", "Bhojpur", "Fariabad", "Kadrabad"];
    if (subDistrict === "Bengaluru North") return ["Jakkur", "Yelahanka", "Hebbal", "Peenya"];
    return [`${subDistrict} Village 1`, `${subDistrict} Village 2`, `${subDistrict} Village 3`];
  },
  getCoordinates: (type, name) => {
    // Rough coordinates for demo map zooming
    const coords = {
      "Karnataka": [15.3173, 75.7139],
      "Uttar Pradesh": [26.8467, 80.9462],
      "Maharashtra": [19.7515, 75.7139],
      "Bengaluru Urban": [12.9716, 77.5946],
      "Ghaziabad": [28.6692, 77.4538],
      "Pune": [18.5204, 73.8567],
      "Modinagar": [28.8354, 77.5815],
      "Bengaluru North": [13.0450, 77.5750],
      "Sikandrabad": [28.4506, 77.7126],
      "Jakkur": [13.0785, 77.6062]
    };
    return coords[name] || null;
  },
  getParcels: (village) => {
    if (!village) return [];
    // Generate some mock parcels based on the village name to prove it's dynamic
    const baseLat = DataService.getCoordinates('village', village)?.[0] || 28.6139;
    const baseLng = DataService.getCoordinates('village', village)?.[1] || 77.2090;
    
    return [
      { id: `${Math.floor(Math.random()*10000)}`, khasra: '412/1', owner: 'Rahul Sharma', status: 'Verified', area: '1.2 Acres', lat: baseLat + 0.001, lng: baseLng + 0.001 },
      { id: `${Math.floor(Math.random()*10000)}`, khasra: '412/2', owner: 'Sunita Devi', status: 'Verified', area: '0.8 Acres', lat: baseLat + 0.002, lng: baseLng - 0.001 },
      { id: `${Math.floor(Math.random()*10000)}`, khasra: '413', owner: 'Rajesh Kumar', status: 'Under Mutation', area: '2.46 Acres', lat: baseLat - 0.001, lng: baseLng + 0.002 },
      { id: `${Math.floor(Math.random()*10000)}`, khasra: '414', owner: 'Disputed Record', status: 'Disputed', area: '3.1 Acres', lat: baseLat - 0.002, lng: baseLng - 0.002 }
    ];
  }
};

const INDIA_CENTER = [22.9074872, 79.581579];
const INDIA_ZOOM = 4.5;

export default function MapView() {
  const [geoData, setGeoData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Location Hierarchy State
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [subDistrict, setSubDistrict] = useState('');
  const [village, setVillage] = useState('');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  
  const [parcels, setParcels] = useState([]);
  const [selectedParcel, setSelectedParcel] = useState(null);
  
  const [mapCenter, setMapCenter] = useState(INDIA_CENTER);
  const [mapZoom, setMapZoom] = useState(INDIA_ZOOM);

  // Derived Dropdown Options
  const districts = useMemo(() => DataService.getDistricts(state), [state]);
  const subDistricts = useMemo(() => DataService.getSubDistricts(district), [district]);
  const villages = useMemo(() => DataService.getVillages(subDistrict), [subDistrict]);

  useEffect(() => {
    // Fetch state boundary data (existing backend functionality)
    api.get('/geodata/states').then(res => {
      setGeoData(res.data);
      setIsLoading(false);
    }).catch(() => {
      setIsLoading(false); // Degrade gracefully
    });
  }, []);

  // Handle location changes
  const handleStateChange = (e) => {
    const val = e.target.value;
    setState(val);
    setDistrict(''); setSubDistrict(''); setVillage(''); setSelectedParcel(null); setParcels([]);
    
    if (val) {
      const coords = DataService.getCoordinates('state', val);
      if (coords) { setMapCenter(coords); setMapZoom(6); }
    } else {
      resetToIndia();
    }
  };

  const handleDistrictChange = (e) => {
    const val = e.target.value;
    setDistrict(val);
    setSubDistrict(''); setVillage(''); setSelectedParcel(null); setParcels([]);
    
    if (val) {
      const coords = DataService.getCoordinates('district', val) || mapCenter;
      setMapCenter(coords); setMapZoom(9);
    }
  };

  const handleSubDistrictChange = (e) => {
    const val = e.target.value;
    setSubDistrict(val);
    setVillage(''); setSelectedParcel(null); setParcels([]);
    
    if (val) {
      const coords = DataService.getCoordinates('subDistrict', val) || mapCenter;
      setMapCenter(coords); setMapZoom(11);
    }
  };

  const handleVillageChange = (e) => {
    const val = e.target.value;
    setVillage(val);
    setSelectedParcel(null);
    
    if (val) {
      const coords = DataService.getCoordinates('village', val) || mapCenter;
      setMapCenter(coords); 
      setMapZoom(14);
      
      // Load mock parcels for this village
      setParcels(DataService.getParcels(val));
    } else {
      setParcels([]);
    }
  };

  const resetToIndia = () => {
    setState(''); setDistrict(''); setSubDistrict(''); setVillage('');
    setSelectedParcel(null); setParcels([]); setSearchQuery('');
    setMapCenter(INDIA_CENTER);
    setMapZoom(INDIA_ZOOM);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setIsSearching(true);
    
    setTimeout(() => {
      setIsSearching(false);
      // Simulate ULPIN search success if something was typed
      if (searchQuery && parcels.length > 0) {
        handleParcelSelect(parcels[0]);
      } else if (searchQuery) {
        // Mock a direct search hit anywhere
        const mockSearchHit = { id: searchQuery, khasra: 'Found-1', owner: 'System Found', status: 'Verified', area: '1.0 Acres', lat: 21.0, lng: 79.0 };
        setParcels([mockSearchHit]);
        handleParcelSelect(mockSearchHit);
      }
    }, 800);
  };

  const handleParcelSelect = (parcel) => {
    setSelectedParcel(parcel);
    setMapCenter([parcel.lat, parcel.lng]);
    setMapZoom(17); // Zoom in close for parcel view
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
        <div className="flex-1 max-w-xl mx-4 hidden md:block">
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
      <div className="flex-1 relative flex flex-col lg:flex-row">
        
        {/* LEFT PANEL: Spatial Land Search */}
        <div className="w-full lg:w-[400px] bg-white/95 backdrop-blur-xl border-r border-[rgba(18,63,44,0.1)] shadow-[10px_0_30px_rgba(0,0,0,0.05)] z-20 flex flex-col h-[50vh] lg:h-full shrink-0">
          
          <div className="p-6 border-b border-[rgba(18,63,44,0.08)] shrink-0 overflow-y-auto">
            <h2 className="text-[18px] font-bold text-[#123F2C] mb-1">Spatial Land Search</h2>
            <p className="text-[13px] font-medium text-[#66756E] mb-5">Query cadastral parcels by Location or ULPIN</p>

            <form onSubmit={handleSearch} className="space-y-4">
              
              {/* India-Wide Cascading Dropdowns */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  {/* STATE */}
                  <div className="relative">
                    <select 
                      className="w-full appearance-none bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] rounded-[10px] py-2.5 pl-3 pr-8 text-[13px] text-[#123F2C] font-semibold focus:outline-none focus:ring-2 focus:ring-[#76A889]/50 cursor-pointer shadow-inner relative z-10"
                      value={state}
                      onChange={handleStateChange}
                    >
                      <option value="">Select State</option>
                      {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B9791] pointer-events-none z-20" />
                  </div>

                  {/* DISTRICT */}
                  <div className="relative">
                    <select 
                      className="w-full appearance-none bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] rounded-[10px] py-2.5 pl-3 pr-8 text-[13px] text-[#123F2C] font-semibold focus:outline-none focus:ring-2 focus:ring-[#76A889]/50 cursor-pointer shadow-inner disabled:opacity-50 relative z-10"
                      value={district}
                      onChange={handleDistrictChange}
                      disabled={!state}
                    >
                      <option value="">{state ? "Select District" : "State required"}</option>
                      {districts.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B9791] pointer-events-none z-20" />
                  </div>

                  {/* SUB-DISTRICT */}
                  <div className="relative">
                    <select 
                      className="w-full appearance-none bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] rounded-[10px] py-2.5 pl-3 pr-8 text-[13px] text-[#123F2C] font-semibold focus:outline-none focus:ring-2 focus:ring-[#76A889]/50 cursor-pointer shadow-inner disabled:opacity-50 relative z-10"
                      value={subDistrict}
                      onChange={handleSubDistrictChange}
                      disabled={!district}
                    >
                      <option value="">{district ? "Select Sub-District" : "District required"}</option>
                      {subDistricts.map(sd => <option key={sd} value={sd}>{sd}</option>)}
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B9791] pointer-events-none z-20" />
                  </div>

                  {/* VILLAGE */}
                  <div className="relative">
                    <select 
                      className="w-full appearance-none bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] rounded-[10px] py-2.5 pl-3 pr-8 text-[13px] text-[#123F2C] font-semibold focus:outline-none focus:ring-2 focus:ring-[#76A889]/50 cursor-pointer shadow-inner disabled:opacity-50 relative z-10"
                      value={village}
                      onChange={handleVillageChange}
                      disabled={!subDistrict}
                    >
                      <option value="">{subDistrict ? "Select Village" : "Sub-Dist required"}</option>
                      {villages.map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B9791] pointer-events-none z-20" />
                  </div>
                </div>
              </div>

              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8B9791]" size={16} />
                <input 
                  type="text" 
                  placeholder="ULPIN / Survey No (e.g. 1024)"
                  className="w-full bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] rounded-[10px] py-2.5 pl-9 pr-4 text-[14px] text-[#123F2C] font-medium focus:outline-none focus:ring-2 focus:ring-[#76A889]/50 focus:bg-white transition-all shadow-inner"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <button 
                type="submit"
                disabled={isSearching || (!searchQuery && !village)}
                className="w-full bg-[#123F2C] text-white py-3 rounded-[10px] font-bold text-[14px] shadow-md hover:bg-[#0B2E21] hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 flex justify-center items-center mt-2"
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
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-[12px] font-bold text-[#8B9791] uppercase tracking-wider">Quick Cadastral Roster</h3>
              {parcels.length > 0 && <span className="text-[10px] font-bold bg-[#EEF3EE] text-[#2E7D5B] px-2 py-0.5 rounded-full border border-[#2E7D5B]/20">DEMO DATA</span>}
            </div>
            
            {parcels.length === 0 ? (
               <div className="flex flex-col items-center justify-center py-10 text-center">
                 <div className="w-12 h-12 bg-[#F5F6F1] rounded-full flex items-center justify-center text-[#8B9791] mb-3">
                   <MapPin size={20} />
                 </div>
                 <p className="text-[13px] text-[#66756E] font-medium max-w-[250px]">
                   {village ? "No cadastral parcels available for this location." : "Select a Village or search ULPIN to view land records."}
                 </p>
               </div>
            ) : (
              <div className="space-y-3">
                {parcels.map(parcel => (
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
            )}
          </div>

          <div className="p-4 bg-white border-t border-[rgba(18,63,44,0.08)] flex items-center justify-center gap-2 text-[#8B9791] text-[12px] font-medium shrink-0">
            <Crosshair size={14} className="text-[#2E7D5B]" />
            Tap any parcel polygon to open 360° ground inspection
          </div>
        </div>

        {/* RIGHT PANEL: Full Bleed Map */}
        <div className="flex-1 relative z-10 bg-[#E5ECE8] h-[50vh] lg:h-full">
          {isLoading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-[1000] bg-[#F5F6F1]">
               <svg className="animate-spin h-10 w-10 text-[#2E7D5B] mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
               <p className="text-[#123F2C] font-bold text-[16px]">Initializing GIS Engine...</p>
            </div>
          ) : (
            <MapContainer 
              center={INDIA_CENTER} 
              zoom={INDIA_ZOOM} 
              style={{ height: '100%', width: '100%' }} 
              zoomControl={false}
              className="z-0"
            >
              <MapController center={mapCenter} zoom={mapZoom} />
              
              {/* Premium Top-Left Zoom Controls */}
              <div className="absolute top-6 left-6 z-[1000] flex flex-col gap-2">
                <ZoomControl position="topleft" />
                <button 
                  onClick={resetToIndia}
                  className="mt-2 w-[36px] h-[36px] bg-[rgba(255,255,255,0.95)] hover:bg-[#F5F6F1] text-[#123F2C] rounded-[12px] shadow-[0_4px_15px_rgba(0,0,0,0.1)] flex items-center justify-center border border-[rgba(18,63,44,0.08)] transition-colors group"
                  title="Reset to India"
                  aria-label="Reset to India"
                >
                  <Navigation size={18} className="group-hover:text-[#2E7D5B] transition-colors" />
                </button>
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
              {geoData && mapZoom < 7 && (
                <GeoJSON 
                  data={geoData} 
                  style={() => ({
                    color: '#A9C96B',
                    weight: 1.5,
                    fillOpacity: 0.05,
                  })}
                  onEachFeature={(feature, layer) => {
                    layer.bindTooltip(feature.properties.name, {
                      permanent: false,
                      direction: 'center',
                      className: 'bg-black/70 text-white border-none shadow-none text-xs font-bold px-2 py-1 rounded'
                    });
                  }}
                />
              )}

              {/* Render Parcels on map */}
              {parcels.map(parcel => (
                <GeoJSON 
                  key={`geo-${parcel.id}-${selectedParcel?.id === parcel.id}`} 
                  data={{
                    type: "Feature",
                    properties: parcel,
                    geometry: {
                      type: "Polygon",
                      coordinates: [[
                        [parcel.lng - 0.001, parcel.lat - 0.001],
                        [parcel.lng + 0.001, parcel.lat - 0.001],
                        [parcel.lng + 0.001, parcel.lat + 0.001],
                        [parcel.lng - 0.001, parcel.lat + 0.001],
                        [parcel.lng - 0.001, parcel.lat - 0.001]
                      ]]
                    }
                  }}
                  style={() => {
                    const isSelected = selectedParcel?.id === parcel.id;
                    const baseColor = parcel.status === 'Disputed' ? '#DC2626' : (parcel.status === 'Under Mutation' ? '#D97706' : '#2E7D5B');
                    return {
                      color: baseColor,
                      weight: isSelected ? 4 : 2,
                      fillColor: baseColor,
                      fillOpacity: isSelected ? 0.4 : 0.1,
                    };
                  }}
                  eventHandlers={{
                    click: () => handleParcelSelect(parcel)
                  }}
                />
              ))}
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
          <div className="absolute bottom-6 right-6 z-[1000] bg-[rgba(255,255,255,0.95)] backdrop-blur-md rounded-[12px] shadow-[0_4px_15px_rgba(0,0,0,0.1)] border border-[rgba(18,63,44,0.1)] p-3 pointer-events-none hidden md:block">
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
        /* Custom dropdown styles to ensure z-index in flex containers */
        select {
          -webkit-appearance: none;
          -moz-appearance: none;
        }
      `}</style>
    </div>
  );
}
