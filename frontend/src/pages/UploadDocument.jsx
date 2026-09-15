import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function UploadDocument() {
  const [title, setTitle] = useState('');
  const [itemType, setItemType] = useState('paper');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [file, setFile] = useState(null);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', title);
    formData.append('item_type', itemType);
    formData.append('description', description);
    formData.append('tags', tags);
    if (file) formData.append('file', file);

    await api.post('/repository/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    navigate('/repository');
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-100">
      <h1 className="text-2xl font-bold font-serif text-navy mb-6">Upload Document</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Title</label>
          <input required type="text" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" value={title} onChange={e => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Type</label>
          <select className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" value={itemType} onChange={e => setItemType(e.target.value)}>
            <option value="paper">Paper</option>
            <option value="dataset">Dataset</option>
            <option value="legal_document">Legal Document</option>
            <option value="case_study">Case Study</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Description / Abstract</label>
          <textarea required rows={4} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" value={description} onChange={e => setDescription(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Tags (comma separated)</label>
          <input type="text" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md" value={tags} onChange={e => setTags(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">File</label>
          <input type="file" className="mt-1 block w-full" onChange={e => setFile(e.target.files[0])} />
        </div>
        <button type="submit" className="w-full bg-navy text-white py-2 px-4 rounded-md hover:bg-opacity-90">Upload & Generate Embedding</button>
      </form>
    </div>
  );
}
