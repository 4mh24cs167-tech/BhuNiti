import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Search } from 'lucide-react';

export default function Repository() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query) return;
    const res = await api.get(`/repository/search?q=${encodeURIComponent(query)}`);
    setResults(res.data);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold font-serif text-navy">Research Repository</h1>
        <Link to="/repository/upload" className="bg-navy text-white px-4 py-2 rounded-md hover:bg-opacity-90 transition-colors">
          Upload Document
        </Link>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <form onSubmit={handleSearch} className="flex space-x-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Semantic search across papers, datasets, legal docs..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-navy focus:border-navy"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
          </div>
          <button type="submit" className="bg-terracotta text-white px-6 py-3 rounded-md font-medium hover:bg-opacity-90 transition-colors">
            Search
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {results.map(item => (
          <div key={item.item_id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start">
              <div>
                <span className="inline-block px-2 py-1 bg-gray-100 text-xs font-medium text-gray-600 rounded uppercase tracking-wider mb-2">
                  {item.item_type}
                </span>
                <h3 className="text-xl font-medium text-navy mb-2">{item.title}</h3>
                <p className="text-gray-600 line-clamp-2">{item.description}</p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {item.tags?.map((tag, i) => (
                <span key={i} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full">#{tag}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
