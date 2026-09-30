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
      setError('Invalid or expired credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex w-full bg-white font-sans">
      {/* Left Side - Visual/Branding */}
      <div className="hidden lg:flex w-1/2 relative bg-navy overflow-hidden items-center justify-center">
        {/* Background Decorative Pattern */}
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
        <div className="absolute inset-0 bg-gradient-to-tr from-navy via-navy to-[#1e3a5f] opacity-90"></div>
        
        {/* Floating geometric shapes for modern tech feel */}
        <div className="absolute top-20 left-20 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
        <div className="absolute bottom-20 right-20 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl"></div>
        
        <div className="relative z-10 p-16 text-white max-w-2xl">
          <div className="inline-block px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-medium tracking-wide mb-6">
            Government of India
          </div>
          <h1 className="text-5xl font-extrabold tracking-tight mb-6 font-serif leading-tight">
            Evidence-Based <br/><span className="text-blue-300">Land Governance.</span>
          </h1>
          <p className="text-lg text-blue-100 font-light leading-relaxed mb-8 border-l-4 border-blue-400 pl-4">
            A comprehensive National Digital Platform for Research, Policy Innovation, and Collaborative Administration.
          </p>
          
          <div className="flex items-center space-x-4 text-sm font-medium text-blue-200">
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse"></span>Secure Portal</div>
            <div className="flex items-center"><span className="w-2 h-2 rounded-full bg-blue-400 mr-2"></span>AI-Powered Insights</div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24 bg-gray-50/50 relative">
        <div className="w-full max-w-md space-y-10">
          
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight font-serif mb-2">Welcome to BhuNiti</h2>
            <p className="text-gray-500 text-sm">Please sign in with your official credentials.</p>
          </div>

          <form className="space-y-6" onSubmit={handleLogin}>
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md animate-fade-in">
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            )}
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Official Email</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    className="appearance-none block w-full px-4 py-3.5 bg-white border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-navy focus:border-transparent transition-all shadow-sm placeholder-gray-400"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type="password"
                    required
                    className="appearance-none block w-full px-4 py-3.5 bg-white border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-navy focus:border-transparent transition-all shadow-sm placeholder-gray-400"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-navy hover:bg-[#1a2d4c] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-navy transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  'Secure Login'
                )}
              </button>
            </div>
            
            <p className="text-center text-xs text-gray-400 font-medium mt-8">
              &copy; {new Date().getFullYear()} Ministry of Rural Development. All rights reserved.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
