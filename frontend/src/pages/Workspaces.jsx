import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Workspaces() {
  const [workspaces, setWorkspaces] = useState([]);
  const [newWsName, setNewWsName] = useState('');

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const fetchWorkspaces = async () => {
    const res = await api.get('/workspaces');
    setWorkspaces(res.data);
  };

  const createWorkspace = async (e) => {
    e.preventDefault();
    if (!newWsName) return;
    await api.post('/workspaces', { name: newWsName });
    setNewWsName('');
    fetchWorkspaces();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold font-serif text-navy">Collaborative Workspaces</h1>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <form onSubmit={createWorkspace} className="flex space-x-4">
          <input 
            type="text" 
            placeholder="New workspace name..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md"
            value={newWsName}
            onChange={e => setNewWsName(e.target.value)}
          />
          <button type="submit" className="bg-navy text-white px-6 py-2 rounded-md hover:bg-opacity-90">Create</button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {workspaces.map(ws => (
          <Link key={ws.workspace_id} to={`/workspaces/${ws.workspace_id}`} className="block bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <h3 className="text-xl font-medium text-navy">{ws.name}</h3>
            <p className="text-sm text-gray-500 mt-2">Created {new Date(ws.created_at).toLocaleDateString()}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
