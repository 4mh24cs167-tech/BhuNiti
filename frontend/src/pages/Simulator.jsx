import { useState, useEffect } from 'react';
import api from '../api';
import { Activity, Play, Info, ArrowRight, Activity as ActivityIcon } from 'lucide-react';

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
    setResult(null); // Clear previous result to show animation again
    try {
      const res = await api.post('/simulate', {
        input_indicator_id: parseInt(inputIndicator),
        input_change_pct: parseFloat(changePct),
        target_indicator_id: parseInt(targetIndicator)
      });
      // Small artificial delay for premium feel
      setTimeout(() => {
        setResult(res.data);
        setLoading(false);
      }, 600);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F5F6F1]">
      {/* Header */}
      <header className="px-10 py-8 bg-white border-b border-[rgba(18,63,44,0.08)] shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-4 max-w-5xl mx-auto w-full">
          <div className="w-12 h-12 rounded-[14px] bg-[#EEF3EE] text-[#2E7D5B] flex items-center justify-center border border-[rgba(18,63,44,0.06)] shadow-sm shrink-0">
            <Activity size={24} strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="text-[28px] font-bold font-serif text-[#123F2C] tracking-tight">Policy Simulation Sandbox</h1>
            <p className="text-[#66756E] text-[14px] mt-1 font-medium">Test "what-if" scenarios based on historical correlation models and AI analysis.</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="p-10 flex-1 overflow-y-auto custom-scrollbar animate-fade-in-up">
        <div className="max-w-5xl mx-auto space-y-8">
          
          {/* Controls Card */}
          <div className="bg-white p-8 md:p-10 rounded-[24px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-[rgba(18,63,44,0.08)]">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8 relative">
              
              {/* Arrow connectors for desktop */}
              <div className="hidden md:block absolute top-1/2 left-[31%] -translate-y-1/2 text-[#A9C96B]">
                <ArrowRight size={24} strokeWidth={1.5} />
              </div>
              <div className="hidden md:block absolute top-1/2 left-[64.5%] -translate-y-1/2 text-[#A9C96B]">
                <ArrowRight size={24} strokeWidth={1.5} />
              </div>

              <div>
                <label className="block text-[13px] font-bold text-[#123F2C] uppercase tracking-wider mb-3">If we change...</label>
                <div className="relative group">
                  <select 
                    className="w-full appearance-none px-5 py-4 bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] text-[#18382C] text-[15px] font-semibold rounded-[16px] focus:outline-none focus:ring-2 focus:ring-[#76A889] focus:border-[#76A889] hover:bg-[#EEF3EE] transition-all cursor-pointer shadow-inner"
                    value={inputIndicator}
                    onChange={e => setInputIndicator(e.target.value)}
                  >
                    {indicators.map(ind => (
                      <option key={ind.indicator_id} value={ind.indicator_id}>{ind.name}</option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#76A889] group-hover:text-[#123F2C] transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </div>
                </div>
              </div>
              
              <div>
                <label className="block text-[13px] font-bold text-[#123F2C] uppercase tracking-wider mb-3 text-center md:text-left">By this percentage (%)</label>
                <div className="relative">
                  <input 
                    type="number" 
                    className="w-full px-5 py-4 bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] text-[#123F2C] text-[18px] font-bold text-center rounded-[16px] focus:outline-none focus:ring-2 focus:ring-[#76A889] focus:border-[#76A889] focus:bg-white transition-all shadow-inner"
                    value={changePct}
                    onChange={e => setChangePct(e.target.value)}
                  />
                  <span className="absolute right-5 top-1/2 -translate-y-1/2 font-bold text-[#8B9791]">%</span>
                </div>
              </div>
              
              <div>
                <label className="block text-[13px] font-bold text-[#123F2C] uppercase tracking-wider mb-3">What happens to...</label>
                <div className="relative group">
                  <select 
                    className="w-full appearance-none px-5 py-4 bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] text-[#18382C] text-[15px] font-semibold rounded-[16px] focus:outline-none focus:ring-2 focus:ring-[#76A889] focus:border-[#76A889] hover:bg-[#EEF3EE] transition-all cursor-pointer shadow-inner"
                    value={targetIndicator}
                    onChange={e => setTargetIndicator(e.target.value)}
                  >
                    {indicators.map(ind => (
                      <option key={ind.indicator_id} value={ind.indicator_id}>{ind.name}</option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#76A889] group-hover:text-[#123F2C] transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
            
            <button 
              onClick={handleSimulate}
              disabled={loading}
              className="w-full bg-[#123F2C] hover:bg-[#0B2E21] text-white font-bold py-5 px-6 rounded-[16px] transition-all disabled:opacity-70 flex justify-center items-center shadow-lg hover:shadow-xl active:scale-[0.99] group text-[16px]"
            >
              {loading ? (
                <span className="flex items-center gap-3">
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Executing AI Model...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Play size={18} fill="currentColor" />
                  Run Simulation
                </span>
              )}
            </button>
          </div>

          {/* Results Area */}
          {result && (
            <div className="bg-[#123F2C] text-white p-10 rounded-[24px] shadow-[0_20px_50px_rgba(11,46,33,0.3)] relative overflow-hidden animate-fade-in-up">
              
              {/* Decorative background element */}
              <div className="absolute right-0 top-0 w-64 h-64 bg-gradient-to-br from-[#2E7D5B]/30 to-transparent rounded-bl-full pointer-events-none"></div>
              
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div>
                  <h3 className="text-[14px] uppercase tracking-widest text-[#A9C96B] font-bold mb-6 flex items-center gap-2">
                    <ActivityIcon size={16} /> Simulation Results
                  </h3>
                  
                  <div className="flex items-baseline space-x-4 mb-2">
                    <div className="text-[72px] font-bold font-serif leading-none tracking-tight">
                      {result.predicted_change_pct > 0 ? '+' : ''}{result.predicted_change_pct}<span className="text-[40px] text-white/80">%</span>
                    </div>
                  </div>
                  
                  <div className="text-[16px] text-[#EEF3EE] font-medium max-w-md">
                    Predicted change in the target indicator based on historical geospatial modeling.
                  </div>
                </div>

                <div className="md:w-1/2 bg-white/10 backdrop-blur-md p-6 rounded-[20px] border border-white/20">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 text-[#A9C96B] shrink-0">
                      <Info size={20} />
                    </div>
                    <div>
                      <h4 className="text-[13px] font-bold text-white uppercase tracking-wider mb-2">Confidence Note</h4>
                      <p className="text-[14px] text-white/90 leading-relaxed font-medium">
                        {result.confidence_note}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
