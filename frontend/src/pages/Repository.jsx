import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Search, FileText, Upload, BookOpen, Clock, Tag } from 'lucide-react';

export default function Repository() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setIsLoading(true);
    setHasSearched(true);
    try {
      const res = await api.get(`/repository/search?q=${encodeURIComponent(query)}`);
      setResults(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F5F6F1]">
      {/* Header */}
      <header className="px-10 py-8 bg-white border-b border-[rgba(18,63,44,0.08)] flex justify-between items-center shrink-0 shadow-sm z-10">
        <div>
          <h1 className="text-[28px] font-bold font-serif text-[#123F2C] tracking-tight">Evidence Repository</h1>
          <p className="text-[#66756E] text-[14px] mt-1 font-medium">AI-powered semantic search across land records and policy documents</p>
        </div>
        <Link 
          to="/repository/upload" 
          className="flex items-center gap-2 bg-[#2E7D5B] text-white px-5 py-2.5 rounded-[10px] font-semibold text-[14px] hover:bg-[#123F2C] transition-all shadow-[0_4px_12px_rgba(46,125,91,0.2)] hover:-translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D5B] focus-visible:ring-offset-2"
        >
          <Upload size={16} />
          Upload Document
        </Link>
      </header>

      {/* Main Content */}
      <div className="p-10 flex-1 overflow-y-auto custom-scrollbar animate-fade-in-up">
        
        {/* Search Bar */}
        <div className="bg-white p-2 rounded-[16px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-[rgba(18,63,44,0.08)] max-w-4xl mx-auto mb-10">
          <form onSubmit={handleSearch} className="flex">
            <div className="relative flex-1">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-[#76A889]" size={22} />
              <input 
                type="text" 
                placeholder="Ask a question about land records, policy, disputes or land governance..."
                className="w-full pl-14 pr-4 py-4 border-none bg-transparent focus:outline-none text-[#123F2C] text-[16px] placeholder-[#8B9791] font-medium"
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>
            <button 
              type="submit" 
              disabled={isLoading || !query.trim()}
              className="bg-[#2E7355] text-white px-8 py-4 rounded-[12px] font-semibold hover:bg-[#123F2C] transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              ) : 'Search Evidence'}
            </button>
          </form>
        </div>

        {/* Results Area */}
        <div className="max-w-4xl mx-auto space-y-5">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-[#8B9791] gap-4">
               <div className="relative w-16 h-16">
                  <div className="absolute inset-0 rounded-full border-4 border-[#EEF3EE]"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-[#2E7D5B] border-t-transparent animate-spin"></div>
               </div>
               <p className="font-medium text-[15px]">Retrieving relevant sources & calculating evidence coverage...</p>
            </div>
          ) : hasSearched && results.length === 0 ? (
            <div className="bg-white p-12 rounded-[20px] shadow-sm border border-[rgba(18,63,44,0.06)] flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-[#F5F6F1] text-[#8B9791] flex items-center justify-center mb-4">
                <Search size={28} />
              </div>
              <h3 className="text-[20px] font-serif font-bold text-[#123F2C] mb-2">No evidence found</h3>
              <p className="text-[#66756E] text-[15px] max-w-md">Try refining your query with broader keywords or upload a new document to the repository.</p>
            </div>
          ) : results.length > 0 ? (
            <>
              <h3 className="text-[14px] font-bold text-[#8B9791] uppercase tracking-wider mb-4 ml-1">Evidence Results ({results.length})</h3>
              {results.map((item, index) => (
                <div key={item.item_id} className="bg-white p-7 rounded-[20px] shadow-[0_4px_20px_rgba(0,0,0,0.02)] border border-[rgba(18,63,44,0.06)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] hover:border-[rgba(18,63,44,0.15)] transition-all animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <FileText size={16} className="text-[#2E7D5B]" />
                      <span className="text-[11px] font-bold text-[#2E7D5B] bg-[#2E7D5B]/10 px-2.5 py-1 rounded-full uppercase tracking-wider">
                        {item.item_type}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-[20px] font-serif font-bold text-[#123F2C] mb-2 hover:text-[#2E7D5B] cursor-pointer transition-colors">{item.title}</h3>
                  <p className="text-[#66756E] text-[15px] leading-relaxed mb-5 line-clamp-3">{item.description}</p>
                  
                  <div className="flex flex-wrap gap-2 pt-4 border-t border-[rgba(18,63,44,0.05)]">
                    {item.tags?.map((tag, i) => (
                      <span key={i} className="flex items-center gap-1 px-3 py-1 bg-[#F5F6F1] text-[#5A7367] border border-[rgba(18,63,44,0.08)] text-[12px] font-medium rounded-full">
                        <Tag size={10} /> {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </>
          ) : (
            <div className="bg-white p-12 rounded-[20px] shadow-sm border border-[rgba(18,63,44,0.06)] flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-[#E5ECE8] text-[#2E7D5B] flex items-center justify-center mb-4">
                <BookOpen size={28} />
              </div>
              <h3 className="text-[20px] font-serif font-bold text-[#123F2C] mb-2">Search the Repository</h3>
              <p className="text-[#66756E] text-[15px] max-w-md">Search across thousands of land records, policy documents, and geospatial datasets instantly.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
