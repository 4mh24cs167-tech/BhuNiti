import { useState, useEffect } from 'react';
import api from '../api';

export default function Simulator() {
  const [indicators, setIndicators] = useState([]);
  const [inputIndicator, setInputIndicator] = useState('');
  const [targetIndicator, setTargetIndicator] = useState('');
  const [changePct, setChangePct] = useState(10);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/indicators').then(res => {
      setIndicators(res.data);
      if (res.data.length >= 2) {
        setInputIndicator(res.data[0].indicator_id);
        setTargetIndicator(res.data[1].indicator_id);
      }
    });
  }, []);

  const handleSimulate = async () => {
    setLoading(true);
    try {
      const res = await api.post('/simulate', {
        input_indicator_id: parseInt(inputIndicator),
        input_change_pct: parseFloat(changePct),
        target_indicator_id: parseInt(targetIndicator)
      });
      setResult(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold font-serif text-navy">Policy Simulation Sandbox</h1>
        <p className="text-gray-600 mt-2">Test "what-if" scenarios based on historical correlation models.</p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">If we change...</label>
            <select 
              className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-navy focus:border-navy"
              value={inputIndicator}
              onChange={e => setInputIndicator(e.target.value)}
            >
              {indicators.map(ind => (
                <option key={ind.indicator_id} value={ind.indicator_id}>{ind.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">By this percentage (%)</label>
            <input 
              type="number" 
              className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-navy focus:border-navy"
              value={changePct}
              onChange={e => setChangePct(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">What happens to...</label>
            <select 
              className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-navy focus:border-navy"
              value={targetIndicator}
              onChange={e => setTargetIndicator(e.target.value)}
            >
              {indicators.map(ind => (
                <option key={ind.indicator_id} value={ind.indicator_id}>{ind.name}</option>
              ))}
            </select>
          </div>
        </div>
        
        <button 
          onClick={handleSimulate}
          disabled={loading}
          className="w-full bg-terracotta hover:bg-opacity-90 text-white font-medium py-3 px-4 rounded-md transition-colors disabled:opacity-50"
        >
          {loading ? 'Running Simulation...' : 'Run Simulation'}
        </button>
      </div>

      {result && (
        <div className="bg-navy text-white p-6 rounded-xl shadow-lg mt-8">
          <h3 className="text-xl font-serif text-gold mb-4">Simulation Results</h3>
          <div className="flex items-center space-x-4 mb-4">
            <div className="text-5xl font-bold">
              {result.predicted_change_pct > 0 ? '+' : ''}{result.predicted_change_pct}%
            </div>
            <div className="text-gray-300">
              predicted change in the target indicator
            </div>
          </div>
          <div className="bg-white/10 p-4 rounded border border-white/20">
            <p className="text-sm italic flex items-start">
              <span className="text-gold mr-2">⚠️</span>
              {result.confidence_note}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
