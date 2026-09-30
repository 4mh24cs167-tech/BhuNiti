import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Users, Plus, Folder, Calendar, ArrowRight } from 'lucide-react';

export default function Workspaces() {
  const [workspaces, setWorkspaces] = useState([]);
  const [newWsName, setNewWsName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const fetchWorkspaces = async () => {
    try {
      const res = await api.get('/workspaces');
      setWorkspaces(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const createWorkspace = async (e) => {
    e.preventDefault();
    if (!newWsName.trim()) return;
    setIsCreating(true);
    try {
      await api.post('/workspaces', { name: newWsName });
      setNewWsName('');
      await fetchWorkspaces();
    } catch (err) {
      console.error(err);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F5F6F1]">
      {/* Header */}
      <header className="px-10 py-8 bg-white border-b border-[rgba(18,63,44,0.08)] shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-[14px] bg-[#EEF3EE] text-[#2E7D5B] flex items-center justify-center border border-[rgba(18,63,44,0.06)] shadow-sm">
            <Users size={24} strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="text-[28px] font-bold font-serif text-[#123F2C] tracking-tight">Collaborative Workspaces</h1>
            <p className="text-[#66756E] text-[14px] mt-1 font-medium">Shared environments for evidence analysis and policy planning</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="p-10 flex-1 overflow-y-auto custom-scrollbar animate-fade-in-up">
        
        {/* Create Workspace Panel */}
        <div className="bg-white p-8 rounded-[20px] shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-[rgba(18,63,44,0.06)] mb-10 max-w-3xl">
          <h3 className="text-[16px] font-bold text-[#123F2C] mb-4 flex items-center gap-2">
            <Plus size={18} className="text-[#2E7D5B]" />
            Create New Workspace
          </h3>
          <form onSubmit={createWorkspace} className="flex gap-4">
            <div className="relative flex-1">
              <Folder className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8B9791]" size={18} />
              <input 
                type="text" 
                placeholder="e.g., Coastal Zone Policy Review 2026..."
                className="w-full pl-11 pr-4 py-3.5 bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#76A889]/50 focus:border-[#76A889] focus:bg-white transition-all text-[#123F2C] text-[15px] font-medium placeholder-[#8B9791]"
                value={newWsName}
                onChange={e => setNewWsName(e.target.value)}
                required
              />
            </div>
            <button 
              type="submit" 
              disabled={isCreating || !newWsName.trim()}
              className="bg-[#123F2C] text-white px-8 py-3.5 rounded-[12px] font-semibold text-[15px] hover:bg-[#0B2E21] transition-all disabled:opacity-50 flex items-center gap-2 shadow-md hover:shadow-lg active:-translate-y-0 hover:-translate-y-0.5"
            >
              {isCreating ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              ) : 'Initialize'}
            </button>
          </form>
        </div>

        {/* Workspaces Grid */}
        <h3 className="text-[14px] font-bold text-[#8B9791] uppercase tracking-wider mb-5 ml-1">Active Workspaces ({workspaces.length})</h3>
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-[#8B9791] gap-4">
             <div className="relative w-12 h-12">
                <div className="absolute inset-0 rounded-full border-4 border-[#EEF3EE]"></div>
                <div className="absolute inset-0 rounded-full border-4 border-[#2E7D5B] border-t-transparent animate-spin"></div>
             </div>
             <p className="font-medium text-[14px]">Loading workspaces...</p>
          </div>
        ) : workspaces.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workspaces.map((ws, index) => (
              <Link 
                key={ws.workspace_id} 
                to={`/workspaces/${ws.workspace_id}`} 
                className="group bg-white p-7 rounded-[20px] shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-[rgba(18,63,44,0.06)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.08)] hover:border-[rgba(18,63,44,0.15)] transition-all duration-300 hover:-translate-y-1 animate-fade-in-up flex flex-col h-full"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="w-12 h-12 rounded-[14px] bg-[#EEF3EE] text-[#2E7D5B] flex items-center justify-center border border-[rgba(18,63,44,0.06)] mb-5 group-hover:bg-[#2E7D5B] group-hover:text-white transition-colors">
                  <Folder size={20} strokeWidth={1.5} />
                </div>
                <h3 className="text-[18px] font-serif font-bold text-[#123F2C] mb-3 leading-tight group-hover:text-[#2E7D5B] transition-colors">{ws.name}</h3>
                
                <div className="mt-auto pt-5 flex items-center justify-between border-t border-[rgba(18,63,44,0.05)]">
                  <div className="flex items-center gap-1.5 text-[#8B9791] text-[12px] font-medium">
                    <Calendar size={12} />
                    <span>Created {new Date(ws.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-[#F5F6F1] flex items-center justify-center text-[#76A889] group-hover:bg-[#2E7D5B] group-hover:text-white transition-colors">
                    <ArrowRight size={14} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white p-12 rounded-[20px] shadow-sm border border-[rgba(18,63,44,0.06)] flex flex-col items-center justify-center text-center max-w-3xl">
            <div className="w-16 h-16 rounded-full bg-[#F5F6F1] text-[#8B9791] flex items-center justify-center mb-4">
              <Folder size={28} />
            </div>
            <h3 className="text-[20px] font-serif font-bold text-[#123F2C] mb-2">No Active Workspaces</h3>
            <p className="text-[#66756E] text-[15px] max-w-md">Initialize a new workspace above to begin collaborating on policy research and analysis.</p>
          </div>
        )}
      </div>
    </div>
  );
}
