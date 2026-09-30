import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { UploadCloud, ArrowLeft, FileText, CheckCircle } from 'lucide-react';

export default function UploadDocument() {
  const [title, setTitle] = useState('');
  const [itemType, setItemType] = useState('paper');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsUploading(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('item_type', itemType);
    formData.append('description', description);
    formData.append('tags', tags);
    if (file) formData.append('file', file);

    try {
      await api.post('/repository/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      navigate('/repository');
    } catch (err) {
      console.error(err);
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F5F6F1]">
      {/* Header */}
      <header className="px-10 py-6 bg-white border-b border-[rgba(18,63,44,0.08)] flex justify-between items-center shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-6">
          <Link to="/repository" className="w-10 h-10 rounded-full bg-[#F5F6F1] flex items-center justify-center text-[#66756E] hover:bg-[#2E7D5B] hover:text-white transition-all shadow-sm">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-[24px] font-bold font-serif text-[#123F2C] tracking-tight">Upload Evidence</h1>
            <p className="text-[#66756E] text-[13px] font-medium mt-0.5">Add to the national geospatial repository</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-10 animate-fade-in-up">
        <div className="max-w-2xl mx-auto bg-white p-10 rounded-[24px] shadow-[0_8px_30px_rgba(0,0,0,0.04)] border border-[rgba(18,63,44,0.08)]">
          
          <div className="flex items-center gap-4 mb-8 pb-8 border-b border-[rgba(18,63,44,0.06)]">
            <div className="w-12 h-12 rounded-[14px] bg-[#EEF3EE] text-[#2E7D5B] flex items-center justify-center border border-[rgba(18,63,44,0.06)] shrink-0">
              <UploadCloud size={24} strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="text-[18px] font-bold text-[#123F2C]">Document Details</h2>
              <p className="text-[13px] text-[#8B9791]">AI will automatically generate semantic embeddings upon upload.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[13px] font-bold text-[#123F2C] uppercase tracking-wider mb-2">Title</label>
              <input 
                required 
                type="text" 
                placeholder="Enter document title"
                className="w-full px-5 py-3.5 bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] text-[#123F2C] text-[15px] font-medium rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#76A889]/50 focus:border-[#76A889] focus:bg-white transition-all placeholder-[#8B9791]" 
                value={title} 
                onChange={e => setTitle(e.target.value)} 
              />
            </div>
            
            <div>
              <label className="block text-[13px] font-bold text-[#123F2C] uppercase tracking-wider mb-2">Document Type</label>
              <div className="relative group">
                <select 
                  className="w-full appearance-none px-5 py-3.5 bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] text-[#123F2C] text-[15px] font-medium rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#76A889]/50 focus:border-[#76A889] hover:bg-[#EEF3EE] transition-all cursor-pointer"
                  value={itemType} 
                  onChange={e => setItemType(e.target.value)}
                >
                  <option value="paper">Research Paper</option>
                  <option value="dataset">Geospatial Dataset</option>
                  <option value="legal_document">Legal Document</option>
                  <option value="case_study">Case Study</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#76A889] group-hover:text-[#123F2C] transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-[13px] font-bold text-[#123F2C] uppercase tracking-wider mb-2">Description / Abstract</label>
              <textarea 
                required 
                rows={4} 
                placeholder="Provide a detailed summary of the document's contents..."
                className="w-full px-5 py-4 bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] text-[#123F2C] text-[15px] font-medium rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#76A889]/50 focus:border-[#76A889] focus:bg-white transition-all placeholder-[#8B9791] resize-none custom-scrollbar" 
                value={description} 
                onChange={e => setDescription(e.target.value)} 
              />
            </div>
            
            <div>
              <label className="block text-[13px] font-bold text-[#123F2C] uppercase tracking-wider mb-2">Tags <span className="text-[#8B9791] font-normal lowercase tracking-normal">(comma separated)</span></label>
              <input 
                type="text" 
                placeholder="e.g. land rights, digitisation, dispute resolution"
                className="w-full px-5 py-3.5 bg-[#F5F6F1] border border-[rgba(18,63,44,0.1)] text-[#123F2C] text-[15px] font-medium rounded-[12px] focus:outline-none focus:ring-2 focus:ring-[#76A889]/50 focus:border-[#76A889] focus:bg-white transition-all placeholder-[#8B9791]" 
                value={tags} 
                onChange={e => setTags(e.target.value)} 
              />
            </div>
            
            <div>
              <label className="block text-[13px] font-bold text-[#123F2C] uppercase tracking-wider mb-2">Source File</label>
              <div className="relative border-2 border-dashed border-[rgba(18,63,44,0.15)] rounded-[16px] p-8 text-center hover:bg-[#F5F6F1] hover:border-[#76A889] transition-colors cursor-pointer group">
                <input 
                  type="file" 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                  onChange={e => setFile(e.target.files[0])} 
                />
                
                {file ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-[#E5ECE8] text-[#2E7D5B] flex items-center justify-center">
                      <CheckCircle size={24} />
                    </div>
                    <span className="text-[14px] font-bold text-[#123F2C]">{file.name}</span>
                    <span className="text-[12px] text-[#66756E]">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-[#F5F6F1] text-[#8B9791] group-hover:text-[#2E7D5B] group-hover:bg-[#E5ECE8] transition-colors flex items-center justify-center">
                      <FileText size={24} />
                    </div>
                    <span className="text-[14px] font-bold text-[#123F2C]">Click to upload or drag and drop</span>
                    <span className="text-[12px] text-[#66756E]">PDF, DOCX, CSV up to 10MB</span>
                  </div>
                )}
              </div>
            </div>
            
            <div className="pt-4 mt-8 border-t border-[rgba(18,63,44,0.06)]">
              <button 
                type="submit" 
                disabled={isUploading || !title || !description}
                className="w-full bg-[#123F2C] text-white py-4 px-6 rounded-[14px] font-bold text-[15px] hover:bg-[#0B2E21] transition-all disabled:opacity-50 disabled:bg-[#8B9791] flex justify-center items-center gap-2 shadow-lg hover:shadow-xl active:scale-[0.99]"
              >
                {isUploading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    Processing Embeddings...
                  </>
                ) : (
                  <>
                    <UploadCloud size={18} />
                    Upload & Generate Embeddings
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
