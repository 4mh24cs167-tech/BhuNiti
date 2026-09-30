import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import api from '../api';
import { Shield, MapPin, Globe, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('admin@bhuniti.gov.in');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="min-h-screen flex w-full bg-bhuniti-deep font-sans overflow-hidden relative">
      
      {/* Background Layers: Topography, Grid, and Glows */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-bhuniti-deep via-bhuniti-primary to-bhuniti-deep opacity-90"></div>
        {/* Subtle GIS grid pattern */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(rgba(120,224,143,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(120,224,143,0.3) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
        {/* Glowing atmospheric orbs */}
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[50%] bg-bhuniti-emerald rounded-full mix-blend-screen filter blur-[150px] opacity-30 animate-pulse" style={{ animationDuration: '8s' }}></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[60%] bg-bhuniti-secondary rounded-full mix-blend-screen filter blur-[150px] opacity-40"></div>
      </div>

      {/* Left Side - Cinematic Visuals */}
      <div className="hidden lg:flex w-1/2 relative z-10 flex-col justify-center p-20 text-white animate-fade-in-up">
        
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-bhuniti-accent/20 backdrop-blur-md text-xs font-semibold tracking-widest uppercase mb-8 shadow-[0_0_15px_rgba(120,224,143,0.1)]">
          <Globe size={14} className="text-bhuniti-accent" />
          <span className="text-bhuniti-mint">Government of India</span>
        </div>
        
        <h1 className="text-5xl lg:text-6xl font-extrabold tracking-tight mb-6 font-serif leading-[1.1]">
          Evidence for Better <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-bhuniti-accent to-bhuniti-bright filter drop-shadow-[0_0_10px_rgba(120,224,143,0.3)]">
            Land Governance.
          </span>
        </h1>
        
        <p className="text-lg text-bhuniti-mint/80 font-light leading-relaxed mb-10 max-w-lg border-l-2 border-bhuniti-emerald pl-5">
          National Digital Platform for Research, Policy Innovation, and Geospatial Intelligence.
        </p>

        <div className="flex flex-col gap-4 mt-8">
          <div className="flex items-center gap-4 text-sm font-medium text-bhuniti-mint/90 p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/5 w-max hover:bg-white/10 transition-colors cursor-default">
            <div className="w-10 h-10 rounded-full bg-bhuniti-emerald/20 flex items-center justify-center border border-bhuniti-emerald/30">
              <MapPin size={18} className="text-bhuniti-accent" />
            </div>
            <div>
              <p className="text-white font-semibold">Geospatial Intelligence</p>
              <p className="text-xs text-bhuniti-muted">Real-time parcel tracking</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-bhuniti-mint/90 p-4 rounded-xl bg-white/5 backdrop-blur-sm border border-white/5 w-max hover:bg-white/10 transition-colors cursor-default">
            <div className="w-10 h-10 rounded-full bg-bhuniti-secondary/40 flex items-center justify-center border border-bhuniti-secondary/50">
              <Shield size={18} className="text-bhuniti-accent" />
            </div>
            <div>
              <p className="text-white font-semibold">Evidence-Backed Policy</p>
              <p className="text-xs text-bhuniti-muted">AI-powered research repository</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form (Glassmorphism) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative z-10">
        
        <div className="w-full max-w-md bg-bhuniti-glassDark backdrop-blur-xl border border-bhuniti-border rounded-3xl p-10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] transform transition-all duration-500 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          
          <div className="flex flex-col items-center mb-10">
            <div className="w-16 h-16 bg-gradient-to-br from-bhuniti-secondary to-bhuniti-primary border border-bhuniti-emerald/30 rounded-2xl flex items-center justify-center mb-5 shadow-[0_0_20px_rgba(31,138,91,0.3)]">
              <Shield size={32} className="text-bhuniti-accent" />
            </div>
            <h2 className="text-3xl font-serif font-bold text-white tracking-tight">BhuNiti</h2>
            <p className="text-bhuniti-muted text-sm mt-2 font-medium">Authorized Personnel Only</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="bg-red-900/30 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl text-sm font-medium text-center backdrop-blur-sm animate-fade-in-up">
                {error}
              </div>
            )}
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-bhuniti-muted uppercase tracking-wider mb-2 ml-1">Official Email</label>
                <input
                  type="email"
                  required
                  className="block w-full px-5 py-4 bg-black/20 border border-white/10 text-white rounded-xl focus:ring-2 focus:ring-bhuniti-accent/50 focus:border-bhuniti-accent/50 focus:bg-black/40 transition-all placeholder-white/20 text-sm shadow-inner"
                  placeholder="Enter your government email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-bhuniti-muted uppercase tracking-wider mb-2 ml-1">Secure Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    className="block w-full pl-5 pr-12 py-4 bg-black/20 border border-white/10 text-white rounded-xl focus:ring-2 focus:ring-bhuniti-accent/50 focus:border-bhuniti-accent/50 focus:bg-black/40 transition-all placeholder-white/20 text-sm shadow-inner"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-bhuniti-muted hover:text-white transition-colors focus:outline-none"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-8 py-4 px-4 bg-gradient-to-r from-bhuniti-emerald to-bhuniti-secondary hover:from-bhuniti-accent hover:to-bhuniti-emerald hover:text-bhuniti-deep text-white rounded-xl font-bold text-sm tracking-wide transition-all duration-300 shadow-[0_0_20px_rgba(31,138,91,0.4)] hover:shadow-[0_0_30px_rgba(120,224,143,0.6)] active:scale-[0.98] disabled:opacity-70 flex justify-center items-center border border-white/10"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Authenticating...
                </span>
              ) : (
                'Secure Login'
              )}
            </button>
          </form>
          
          <p className="text-center text-[10px] text-white/30 font-medium mt-8 uppercase tracking-widest">
            Protected by National Data Security Protocols
          </p>
        </div>
      </div>
    </div>
  );
}
