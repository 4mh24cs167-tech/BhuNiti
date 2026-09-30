import { useState, useEffect } from 'react';
import api from '../api';
import { Shield, Clock, User, Activity, Globe } from 'lucide-react';

export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.get('/audit/logs')
      .then(res => {
        setLogs(res.data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  return (
    <div className="flex flex-col h-full bg-[#F5F6F1]">
      {/* Header */}
      <header className="px-10 py-8 bg-white border-b border-[rgba(18,63,44,0.08)] flex justify-between items-center shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-[14px] bg-[#EEF3EE] text-[#2E7D5B] flex items-center justify-center border border-[rgba(18,63,44,0.06)] shadow-sm shrink-0">
            <Shield size={24} strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="text-[28px] font-bold font-serif text-[#123F2C] tracking-tight">Security Audit Logs</h1>
            <p className="text-[#66756E] text-[14px] mt-1 font-medium">Immutable system access and modification history</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="p-10 flex-1 overflow-y-auto custom-scrollbar animate-fade-in-up">
        
        <div className="bg-white rounded-[24px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-[rgba(18,63,44,0.08)] overflow-hidden">
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F8FAF9] border-b border-[rgba(18,63,44,0.08)]">
                  <th className="px-8 py-5 text-[12px] font-bold text-[#8B9791] uppercase tracking-wider">
                    <div className="flex items-center gap-2"><Clock size={14} /> Timestamp</div>
                  </th>
                  <th className="px-8 py-5 text-[12px] font-bold text-[#8B9791] uppercase tracking-wider">
                    <div className="flex items-center gap-2"><User size={14} /> User / Actor</div>
                  </th>
                  <th className="px-8 py-5 text-[12px] font-bold text-[#8B9791] uppercase tracking-wider">
                    <div className="flex items-center gap-2"><Activity size={14} /> Action Event</div>
                  </th>
                  <th className="px-8 py-5 text-[12px] font-bold text-[#8B9791] uppercase tracking-wider">
                    <div className="flex items-center gap-2"><Globe size={14} /> Network Source</div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(18,63,44,0.04)]">
                {isLoading ? (
                  <tr>
                    <td colSpan="4" className="px-8 py-16 text-center text-[#8B9791]">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <svg className="animate-spin h-6 w-6 text-[#2E7D5B]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        <span className="text-[14px] font-medium">Fetching immutable logs...</span>
                      </div>
                    </td>
                  </tr>
                ) : logs.length > 0 ? (
                  logs.map((log, index) => (
                    <tr key={log.log_id} className="hover:bg-[#FDFDFD] transition-colors group">
                      <td className="px-8 py-5 whitespace-nowrap text-[13px] text-[#66756E] font-medium font-mono">
                        {new Date(log.timestamp).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 bg-[#F5F6F1] px-2.5 py-1 rounded-md text-[12px] font-bold text-[#123F2C] border border-[rgba(18,63,44,0.08)]">
                          {log.user_id ? log.user_id.substring(0, 8) + '...' : 'SYSTEM_PROCESS'}
                        </span>
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-[14px] font-semibold text-[#123F2C]">
                        {log.action}
                      </td>
                      <td className="px-8 py-5 whitespace-nowrap text-[13px] text-[#8B9791] font-mono group-hover:text-[#2E7D5B] transition-colors">
                        {log.ip_address}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-8 py-16 text-center">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Shield size={32} className="text-[#8B9791] opacity-50 mb-2" />
                        <span className="text-[15px] font-bold text-[#123F2C]">No Audit Logs Available</span>
                        <span className="text-[14px] text-[#66756E]">You may not have the required administrative clearance to view this data.</span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        
        <div className="mt-6 flex items-center justify-center gap-2 text-[#8B9791] text-[12px] font-medium uppercase tracking-wider">
          <Shield size={12} /> Data is cryptographically hashed for immutability
        </div>
      </div>
    </div>
  );
}
