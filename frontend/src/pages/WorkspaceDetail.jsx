import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import { ArrowLeft, MessageSquare, Send, Clock, User } from 'lucide-react';
import { useStore } from '../store';

export default function WorkspaceDetail() {
  const { id } = useParams();
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const messagesEndRef = useRef(null);
  const { user } = useStore();

  useEffect(() => {
    fetchNotes();
  }, [id]);

  useEffect(() => {
    scrollToBottom();
  }, [notes]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchNotes = async () => {
    try {
      const res = await api.get(`/workspaces/${id}/notes`);
      setNotes(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const addNote = async (e) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setIsSubmitting(true);
    try {
      await api.post(`/workspaces/${id}/notes`, { content: newNote });
      setNewNote('');
      await fetchNotes();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      addNote(e);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F5F6F1]">
      {/* Header */}
      <header className="px-10 py-6 bg-white border-b border-[rgba(18,63,44,0.08)] flex justify-between items-center shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-6">
          <Link to="/workspaces" className="w-10 h-10 rounded-full bg-[#F5F6F1] flex items-center justify-center text-[#66756E] hover:bg-[#2E7D5B] hover:text-white transition-all shadow-sm">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold text-[#2E7D5B] bg-[#2E7D5B]/10 px-2 py-0.5 rounded uppercase tracking-widest">Active Workspace</span>
              <span className="text-[#8B9791] text-[12px] font-medium font-mono">ID: {id}</span>
            </div>
            <h1 className="text-[24px] font-bold font-serif text-[#123F2C] tracking-tight">Research & Discussion</h1>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden flex flex-col p-10 animate-fade-in-up">
        
        <div className="bg-white rounded-[24px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-[rgba(18,63,44,0.08)] flex flex-col h-full overflow-hidden max-w-5xl mx-auto w-full">
          
          {/* Discussion Canvas */}
          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-[#FDFDFD]">
            {isLoading ? (
              <div className="h-full flex flex-col items-center justify-center text-[#8B9791] gap-4">
                 <svg className="animate-spin h-8 w-8 text-[#2E7D5B]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                 <p className="font-medium text-[14px]">Loading workspace notes...</p>
              </div>
            ) : notes.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto">
                <div className="w-16 h-16 rounded-full bg-[#F5F6F1] text-[#8B9791] flex items-center justify-center mb-6">
                  <MessageSquare size={28} />
                </div>
                <h3 className="text-[20px] font-serif font-bold text-[#123F2C] mb-2">Workspace Empty</h3>
                <p className="text-[#66756E] text-[15px] leading-relaxed">Start the discussion by adding your first research note, policy analysis, or geospatial finding below.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {notes.map((note, index) => {
                  // Simulate differentiating own notes from others based on a mock check. In reality, we'd check note.user_id === user.id
                  const isOwnNote = true; // For now, all notes look like the current user's or just left-aligned cleanly
                  
                  return (
                    <div key={note.note_id} className={`flex gap-4 animate-fade-in-up`} style={{ animationDelay: `${Math.min(index * 20, 300)}ms` }}>
                      <div className="w-10 h-10 rounded-full bg-[#E5ECE8] border border-[rgba(18,63,44,0.1)] flex items-center justify-center text-[#2E7D5B] shrink-0 mt-1">
                        <User size={16} />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1.5 ml-1">
                          <span className="text-[13px] font-bold text-[#123F2C]">Team Member</span>
                          <span className="text-[11px] font-medium text-[#8B9791] flex items-center gap-1">
                            <Clock size={10} />
                            {new Date(note.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        
                        <div className="bg-[#F5F6F1] border border-[rgba(18,63,44,0.06)] p-5 rounded-[2px_20px_20px_20px] text-[#18382C] text-[15px] leading-relaxed shadow-sm">
                          {note.content.split('\n').map((paragraph, i) => (
                            <p key={i} className={i !== 0 ? 'mt-2' : ''}>{paragraph}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
          
          {/* Composer Area */}
          <div className="p-6 bg-white border-t border-[rgba(18,63,44,0.08)]">
            <form onSubmit={addNote} className="relative max-w-4xl mx-auto flex flex-col">
              <textarea 
                rows="3"
                placeholder="Add a note, link evidence, or propose a policy change... (Press Shift+Enter for new line)"
                className="w-full p-4 pr-16 bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] rounded-[16px] focus:outline-none focus:ring-2 focus:ring-[#76A889]/50 focus:border-[#76A889] focus:bg-white transition-all text-[#123F2C] text-[15px] resize-none custom-scrollbar shadow-inner"
                value={newNote}
                onChange={e => setNewNote(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isSubmitting}
              ></textarea>
              
              <button 
                type="submit" 
                disabled={isSubmitting || !newNote.trim()}
                className="absolute right-3 bottom-3 w-10 h-10 bg-[#2E7D5B] text-white rounded-[12px] flex items-center justify-center hover:bg-[#123F2C] transition-all disabled:opacity-50 disabled:bg-[#8B9791] shadow-md"
                title="Post Note (Enter)"
              >
                {isSubmitting ? (
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  <Send size={18} className="translate-x-[-1px] translate-y-[1px]" />
                )}
              </button>
            </form>
            <div className="max-w-4xl mx-auto mt-2 text-[11px] text-[#8B9791] font-medium text-center">
              Notes are permanently recorded in the workspace timeline for evidence tracking.
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
