import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../api';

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
        // Aggregate by year for national average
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
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold font-serif text-navy">National Dashboard</h1>
        <select 
          className="px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-navy focus:border-navy"
          value={selectedIndicator}
          onChange={(e) => setSelectedIndicator(e.target.value)}
        >
          {indicators.map(ind => (
            <option key={ind.indicator_id} value={ind.indicator_id}>{ind.name} ({ind.unit})</option>
          ))}
        </select>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-96">
        <h3 className="text-lg font-medium mb-4 text-gray-700">Trend Analysis</h3>
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="year" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
              />
              <Legend />
              <Line type="monotone" dataKey="value" stroke="#C1694F" strokeWidth={3} activeDot={{ r: 8 }} name="National Average" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-gray-400">
            No data available for this indicator.
          </div>
        )}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Total Records Digitized</h4>
          <p className="text-3xl font-bold text-navy">87.4%</p>
          <p className="text-xs text-green-600 mt-2">↑ 2.1% from last year</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Active Land Disputes</h4>
          <p className="text-3xl font-bold text-terracotta">2.4M</p>
          <p className="text-xs text-red-600 mt-2">↑ 0.5% from last year</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Avg Acquisition Delay</h4>
          <p className="text-3xl font-bold text-navy">412 Days</p>
          <p className="text-xs text-green-600 mt-2">↓ 15 days from last year</p>
        </div>
      </div>
    </div>
  );
}
