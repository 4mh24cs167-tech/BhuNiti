import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import api from '../api';

export default function Login() {
  const [email, setEmail] = useState('admin@bhuniti.gov.in');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { setAuth } = useStore();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);
      
      const res = await api.post('/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });
      const token = res.data.access_token;
      
      const userRes = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setAuth(userRes.data, token);
      navigate('/dashboard');
    } catch (err) {
      setError('Authentication failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f3f4f9] font-sans relative overflow-hidden">
      {/* Decorative Material Shapes */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#d3e3fd] rounded-full mix-blend-multiply filter blur-[80px] opacity-70"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[600px] h-[600px] bg-[#c2e7ff] rounded-full mix-blend-multiply filter blur-[100px] opacity-70"></div>

      <div className="w-full max-w-[420px] bg-white rounded-[28px] shadow-[0_4px_20px_rgba(0,0,0,0.05)] p-8 sm:p-10 relative z-10 mx-4 border border-[#e0e2ec]">
        
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-[#0b57d0] text-white rounded-2xl flex items-center justify-center mb-5 shadow-sm transform transition-transform hover:scale-105">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6.75h1.5m-1.5 3h1.5m-1.5 3h1.5" />
            </svg>
          </div>
          <h2 className="text-[28px] font-semibold text-[#1a1b21] tracking-tight">BhuNiti</h2>
          <p className="text-[#44474e] text-sm mt-1 font-medium">National Digital Platform</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          {error && (
            <div className="bg-[#ba1a1a]/10 text-[#ba1a1a] px-4 py-3 rounded-2xl text-sm font-medium text-center">
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-[#44474e] group-focus-within:text-[#0b57d0] transition-colors" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <input
                type="email"
                required
                className="block w-full pl-11 pr-4 py-4 bg-[#f3f4f9] border-none text-[#1a1b21] rounded-2xl focus:ring-2 focus:ring-[#0b57d0] focus:bg-white transition-all placeholder-[#74777f] text-[15px]"
                placeholder="Official Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-[#44474e] group-focus-within:text-[#0b57d0] transition-colors" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <input
                type="password"
                required
                className="block w-full pl-11 pr-4 py-4 bg-[#f3f4f9] border-none text-[#1a1b21] rounded-2xl focus:ring-2 focus:ring-[#0b57d0] focus:bg-white transition-all placeholder-[#74777f] text-[15px]"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-6 py-4 px-4 bg-[#0b57d0] hover:bg-[#0842a0] text-white rounded-full font-medium text-[15px] transition-all shadow-[0_1px_3px_rgba(0,0,0,0.1)] active:scale-[0.98] disabled:opacity-70 flex justify-center items-center"
          >
            {isLoading ? (
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-[12px] text-[#74777f] font-medium">
            Authorized Personnel Only
          </p>
        </div>
      </div>
    </div>
  );
}
