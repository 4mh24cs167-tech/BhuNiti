import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../api';
import { TrendingUp, AlertTriangle, Clock, MapPin, Search } from 'lucide-react';

export default function Dashboard() {
  const [indicators, setIndicators] = useState([]);
  const [data, setData] = useState([]);
  const [selectedIndicator, setSelectedIndicator] = useState('');

  useEffect(() => {
    api.get('/indicators').then(res => {
      setIndicators(res.data);
      if (res.data.length > 0) {
        setSelectedIndicator(res.data[0].indicator_id);
      }
    });
  }, []);

  useEffect(() => {
    if (selectedIndicator) {
      api.get(`/indicator-values?indicator_id=${selectedIndicator}`).then(res => {
        const yearGroups = {};
        res.data.forEach(d => {
          if (!yearGroups[d.year]) {
            yearGroups[d.year] = { year: d.year, total: 0, count: 0 };
          }
          yearGroups[d.year].total += d.value;
          yearGroups[d.year].count += 1;
        });
        
        const chartData = Object.values(yearGroups).map(g => ({
          year: g.year,
          value: parseFloat((g.total / g.count).toFixed(2))
        })).sort((a, b) => a.year - b.year);
        
        setData(chartData);
      });
    }
  }, [selectedIndicator]);

  return (
    <div className="flex flex-col h-full bg-[#F5F6F1]">
      {/* Header Area */}
      <header className="px-10 py-8 bg-white border-b border-[rgba(18,63,44,0.08)] flex justify-between items-center shrink-0 shadow-sm z-10">
        <div>
          <h1 className="text-[28px] font-bold font-serif text-[#123F2C] tracking-tight">National Dashboard</h1>
          <p className="text-[#66756E] text-[14px] mt-1 font-medium">Aggregated land governance analytics</p>
        </div>
        
        <div className="relative group">
          <select 
            className="appearance-none pl-4 pr-10 py-2.5 bg-[#F5F6F1] border border-[rgba(18,63,44,0.12)] text-[#18382C] text-[14px] font-semibold rounded-[10px] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#76A889] focus:border-[#76A889] cursor-pointer hover:bg-[#EEF3EE] transition-colors"
            value={selectedIndicator}
            onChange={(e) => setSelectedIndicator(e.target.value)}
          >
            {indicators.map(ind => (
              <option key={ind.indicator_id} value={ind.indicator_id}>{ind.name} ({ind.unit})</option>
            ))}
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#76A889] group-hover:text-[#123F2C] transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </div>
        </div>
      </header>

      {/* Main Content Scrollable Area */}
      <div className="p-10 flex-1 overflow-y-auto custom-scrollbar animate-fade-in-up">
        
        {/* KPI Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          
          <div className="bg-white p-7 rounded-[20px] shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-[rgba(18,63,44,0.06)] group hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)] transition-all flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-full bg-[#E5ECE8] text-[#2E7D5B] flex items-center justify-center">
                  <MapPin size={18} strokeWidth={2} />
                </div>
                <span className="flex items-center gap-1 text-[12px] font-bold text-[#2E7D5B] bg-[#2E7D5B]/10 px-2.5 py-1 rounded-full">
                  ↑ 2.1%
                </span>
              </div>
              <h4 className="text-[13px] font-bold text-[#8B9791] uppercase tracking-wider mb-1">Total Records Digitized</h4>
              <p className="text-[32px] font-extrabold text-[#123F2C] tracking-tight">87.4%</p>
            </div>
          </div>
          
          <div className="bg-white p-7 rounded-[20px] shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-[rgba(18,63,44,0.06)] group hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)] transition-all flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                  <AlertTriangle size={18} strokeWidth={2} />
                </div>
                <span className="flex items-center gap-1 text-[12px] font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-full">
                  ↑ 0.5%
                </span>
              </div>
              <h4 className="text-[13px] font-bold text-[#8B9791] uppercase tracking-wider mb-1">Active Land Disputes</h4>
              <p className="text-[32px] font-extrabold text-[#123F2C] tracking-tight">2.4<span className="text-[20px] text-[#66756E]">M</span></p>
            </div>
          </div>
          
          <div className="bg-white p-7 rounded-[20px] shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-[rgba(18,63,44,0.06)] group hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)] transition-all flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-full bg-[#E5ECE8] text-[#123F2C] flex items-center justify-center">
                  <Clock size={18} strokeWidth={2} />
                </div>
                <span className="flex items-center gap-1 text-[12px] font-bold text-[#2E7D5B] bg-[#2E7D5B]/10 px-2.5 py-1 rounded-full">
                  ↓ 15 days
                </span>
              </div>
              <h4 className="text-[13px] font-bold text-[#8B9791] uppercase tracking-wider mb-1">Avg Acquisition Delay</h4>
              <p className="text-[32px] font-extrabold text-[#123F2C] tracking-tight">412 <span className="text-[16px] text-[#66756E] font-semibold">Days</span></p>
            </div>
          </div>
        </div>

        {/* Chart Area */}
        <div className="bg-white p-8 rounded-[24px] shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-[rgba(18,63,44,0.06)] h-[420px] flex flex-col">
          <div className="flex items-center justify-between mb-6">
             <h3 className="text-[18px] font-serif font-bold text-[#123F2C]">Historical Trend Analysis</h3>
             <div className="flex items-center gap-2 text-[12px] font-medium text-[#66756E] bg-[#F5F6F1] px-3 py-1.5 rounded-lg border border-[rgba(18,63,44,0.08)]">
                <TrendingUp size={14} /> National Average
             </div>
          </div>
          
          <div className="flex-1 w-full">
            {data.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#E5ECE8" />
                  <XAxis 
                    dataKey="year" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#8B9791', fontSize: 13, fontWeight: 500 }} 
                    dy={15}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#8B9791', fontSize: 13, fontWeight: 500 }}
                    dx={-10}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '12px', 
                      border: '1px solid rgba(18,63,44,0.1)', 
                      boxShadow: '0 10px 25px rgba(0,0,0,0.05)',
                      backgroundColor: 'rgba(255,255,255,0.95)',
                      backdropFilter: 'blur(8px)',
                      color: '#123F2C',
                      fontWeight: 600,
                      padding: '12px 16px'
                    }}
                    itemStyle={{ color: '#2E7D5B' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="#2E7D5B" 
                    strokeWidth={3} 
                    dot={{ r: 4, strokeWidth: 2, fill: '#FFFFFF' }}
                    activeDot={{ r: 7, strokeWidth: 2, stroke: '#FFFFFF', fill: '#2E7D5B' }} 
                    name="National Average" 
                    animationDuration={1500}
                    animationEasing="ease-out"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-[#8B9791] font-medium flex-col gap-3">
                <Search size={32} className="opacity-20" />
                No data available for this indicator.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
