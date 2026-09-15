import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';

export default function WorkspaceDetail() {
  const { id } = useParams();
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    fetchNotes();
  }, [id]);

  const fetchNotes = async () => {
    const res = await api.get(`/workspaces/${id}/notes`);
    setNotes(res.data);
  };

  const addNote = async (e) => {
    e.preventDefault();
    if (!newNote) return;
    await api.post(`/workspaces/${id}/notes`, { content: newNote });
    setNewNote('');
    fetchNotes();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold font-serif text-navy">Workspace Discussion</h1>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 min-h-[400px] flex flex-col">
        <div className="flex-1 space-y-4 mb-6">
          {notes.map(note => (
            <div key={note.note_id} className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-800">{note.content}</p>
              <span className="text-xs text-gray-400 mt-2 block">{new Date(note.created_at).toLocaleString()}</span>
            </div>
          ))}
          {notes.length === 0 && <p className="text-gray-400 text-center py-10">No notes yet.</p>}
        </div>
        
        <form onSubmit={addNote} className="mt-auto">
          <textarea 
            rows="3"
            placeholder="Add a note or analysis..."
            className="w-full p-3 border border-gray-300 rounded-md mb-2"
            value={newNote}
            onChange={e => setNewNote(e.target.value)}
          ></textarea>
          <button type="submit" className="bg-terracotta text-white px-6 py-2 rounded-md hover:bg-opacity-90">Post Note</button>
        </form>
      </div>
    </div>
  );
}
