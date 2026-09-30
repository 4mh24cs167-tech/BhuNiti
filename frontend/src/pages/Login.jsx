import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import api from '../api';
import { Shield, CheckCircle, UserCheck, Lock, Mail, Map, Navigation, Eye, EyeOff, Globe } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('admin@bhuniti.gov.in');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { setAuth } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
  }, []);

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
    <div className="min-h-screen min-h-[100svh] w-full relative overflow-hidden bg-[#061C16] font-sans selection:bg-[#2E7D5B] selection:text-white">
      
      {/* 1. HERO BACKGROUND */}
      <div className={`absolute inset-0 z-0 transition-opacity duration-1000 ease-out ${mounted ? 'opacity-100' : 'opacity-0'}`}>
        <img 
          src="/bhuniti-landscape-hero.jpg" 
          alt="Indian Agricultural Landscape" 
          className="absolute inset-0 w-full h-full object-cover object-center transform transition-transform duration-[30s] ease-linear scale-100 hover:scale-105"
        />
        {/* Subtle cinematic overlay to ensure white text is readable without ruining the image */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#061C16]/60 via-[#061C16]/20 to-transparent"></div>
        <div className="absolute inset-0 bg-black/10 backdrop-blur-[1px]"></div>
      </div>

      {/* 2. FLOATING NAVIGATION BAR */}
      <nav className={`absolute top-6 left-[6%] right-[6%] z-40 flex items-center justify-between transition-all duration-1000 delay-300 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/30 flex items-center justify-center">
            <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6 text-white" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
            </svg>
          </div>
          <span className="text-2xl font-serif text-white tracking-wide">Bhūniti</span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-sm text-white/90 font-medium">
          <a href="#" className="hover:text-white hover:underline underline-offset-4 transition-all">Home</a>
          <a href="#" className="hover:text-white hover:underline underline-offset-4 transition-all">Services</a>
          <a href="#" className="hover:text-white hover:underline underline-offset-4 transition-all">Records</a>
          <a href="#" className="hover:text-white hover:underline underline-offset-4 transition-all">About</a>
          <a href="#" className="hover:text-white hover:underline underline-offset-4 transition-all">Contact</a>
        </div>
        
        <div className="hidden sm:flex items-center gap-4">
          <button className="text-white hover:bg-white/10 p-2 rounded-full transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
            </svg>
          </button>
        </div>
      </nav>

      {/* 3. HERO CONTENT (LEFT SIDE) */}
      <div className={`absolute left-[6%] top-[30%] lg:top-[35%] z-20 transition-all duration-1000 delay-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <h1 className="text-5xl md:text-[64px] font-serif text-white leading-[1.05] tracking-tight mb-5">
          Your Land.<br />
          Our Shared Future.
        </h1>
        <p className="text-[17px] text-white/85 max-w-[420px] leading-relaxed mb-10 font-medium">
          Digitizing land records, empowering citizens and building transparent communities.
        </p>
        
        {/* 4. FEATURE ICONS */}
        <div className="flex flex-wrap gap-8 lg:gap-12">
          {[
            { icon: Shield, line1: "Secure", line2: "Records" },
            { icon: UserCheck, line1: "Verified", line2: "Ownership" },
            { icon: CheckCircle, line1: "Easy", line2: "Access" },
            { icon: Globe, line1: "Better", line2: "Governance" }
          ].map((feature, idx) => (
            <div key={idx} className="flex flex-col items-center gap-3 group cursor-default">
              <div className="w-12 h-12 rounded-full border border-white/30 flex items-center justify-center bg-white/5 backdrop-blur-sm group-hover:bg-white/15 transition-all">
                <feature.icon className="w-5 h-5 text-white" strokeWidth={1.5} />
              </div>
              <div className="text-center text-[11px] uppercase tracking-wider text-white/90 font-semibold leading-tight">
                {feature.line1}<br/>{feature.line2}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5. GEOSPATIAL VISUALIZATION (CENTER) */}
      <div className={`absolute top-1/2 left-[45%] -translate-x-1/2 -translate-y-1/2 z-10 hidden lg:block transition-all duration-1000 delay-700 ${mounted ? 'opacity-100' : 'opacity-0 scale-95'}`}>
        <div className="relative w-[300px] h-[300px]">
          {/* Subtle Cadastral Lines */}
          <svg className="absolute inset-0 w-full h-full overflow-visible drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
            <path d="M50,150 L120,80 L250,110 L220,240 L80,210 Z" fill="rgba(46,125,91,0.2)" stroke="rgba(255,255,255,0.5)" strokeWidth="1" strokeDasharray="4 4" className="animate-pulse" />
            <path d="M120,80 L180,20 L280,50 L250,110 Z" fill="transparent" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
            <path d="M50,150 L20,200 L80,210 Z" fill="transparent" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
          </svg>
          {/* Location Pin */}
          <div className="absolute top-[130px] left-[140px] flex items-center justify-center">
            <div className="w-4 h-4 bg-[#A9C96B] rounded-full shadow-[0_0_15px_rgba(169,201,107,0.8)] absolute animate-ping"></div>
            <div className="w-2 h-2 bg-white rounded-full relative z-10"></div>
          </div>
          {/* Floating Info Card */}
          <div className="absolute top-[30px] left-[180px] bg-white/90 backdrop-blur-md rounded-xl p-3 shadow-xl border border-white flex flex-col gap-1 w-[160px] transform hover:-translate-y-1 transition-transform">
            <p className="text-[9px] font-bold text-[#2E7D5B] tracking-wider uppercase mb-1 flex items-center gap-1"><span className="w-1.5 h-1.5 bg-[#A9C96B] rounded-full"></span> Land Parcel</p>
            <p className="text-[11px] font-semibold text-gray-800">Survey No: 245/3A</p>
            <p className="text-[10px] text-gray-600">Area: 2.46 Acres</p>
            <p className="text-[10px] text-gray-600">Owner: Verified</p>
          </div>
        </div>
      </div>

      {/* 6. SATELLITE VIEW FLOATER (LOWER CENTER-RIGHT) */}
      <div className={`absolute bottom-[10%] right-[40%] z-20 hidden xl:flex items-center gap-3 bg-[#123F2C]/60 backdrop-blur-md border border-white/20 rounded-full px-4 py-2 shadow-lg transition-all duration-1000 delay-1000 ${mounted ? 'opacity-100' : 'opacity-0 translate-y-4'}`}>
        <Map className="w-4 h-4 text-white" />
        <div className="flex flex-col">
          <span className="text-[11px] text-white font-semibold tracking-wide">Live Satellite View</span>
          <span className="text-[9px] text-white/70">Real-time land visualization</span>
        </div>
      </div>

      {/* 7. PREMIUM LOGIN CARD (RIGHT SIDE) */}
      <div className={`absolute right-[8%] top-[12%] lg:top-[15%] w-full max-w-[400px] z-30 transition-all duration-1000 ease-out delay-[800ms] ${mounted ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-12'}`}>
        <div className="bg-[rgba(255,255,255,0.88)] backdrop-blur-[20px] border border-white/60 rounded-[24px] p-10 shadow-[0_30px_60px_rgba(0,0,0,0.12)]">
          
          <div className="flex flex-col items-center mb-8">
            <div className="flex items-center gap-2 mb-4">
               <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-[#123F2C]" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
              </svg>
              <h2 className="text-[22px] font-serif font-bold text-[#123F2C] tracking-wide">Bhūniti</h2>
            </div>
            <h3 className="text-[26px] font-serif font-bold text-[#123F2C] tracking-tight mb-1">Welcome Back</h3>
            <p className="text-[#5A7367] text-[13px] font-medium">Access your land records and services</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-[13px] font-medium text-center border border-red-100">
                {error}
              </div>
            )}
            
            <div className="space-y-4">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-[18px] w-[18px] text-[#76A889] group-focus-within:text-[#2E7D5B] transition-colors" />
                </div>
                <input
                  type="email"
                  required
                  className="block w-full pl-[42px] pr-4 h-[50px] bg-[rgba(255,255,255,0.65)] border border-[rgba(30,70,50,0.15)] text-[#123F2C] rounded-[10px] focus:ring-2 focus:ring-[#76A889]/30 focus:border-[#76A889] focus:bg-white transition-all placeholder-[#76A889] text-[14px] font-medium shadow-sm outline-none"
                  placeholder="Email or Mobile Number"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-[18px] w-[18px] text-[#76A889] group-focus-within:text-[#2E7D5B] transition-colors" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  className="block w-full pl-[42px] pr-12 h-[50px] bg-[rgba(255,255,255,0.65)] border border-[rgba(30,70,50,0.15)] text-[#123F2C] rounded-[10px] focus:ring-2 focus:ring-[#76A889]/30 focus:border-[#76A889] focus:bg-white transition-all placeholder-[#76A889] text-[14px] font-medium shadow-sm outline-none"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#76A889] hover:text-[#2E7D5B] transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input type="checkbox" className="w-3.5 h-3.5 rounded-sm border-[#76A889] text-[#2E7D5B] focus:ring-[#2E7D5B] accent-[#2E7D5B]" />
                <span className="text-[12px] font-medium text-[#5A7367] group-hover:text-[#2E7D5B]">Remember me</span>
              </label>
              <a href="#" className="text-[12px] font-medium text-[#5A7367] hover:text-[#2E7D5B] transition-colors">Forgot password?</a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-[50px] mt-2 bg-[#2E7355] hover:bg-[#256348] text-white rounded-[10px] font-semibold text-[15px] transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-[1px] active:scale-[0.98] disabled:opacity-70 flex justify-center items-center group"
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              ) : (
                <span className="flex items-center gap-2">Sign in <Navigation size={14} className="rotate-90 group-hover:translate-x-1 transition-transform" /></span>
              )}
            </button>
          </form>
          
          <div className="mt-8 flex items-center justify-center gap-4">
            <div className="h-px bg-[rgba(30,70,50,0.1)] flex-1"></div>
            <span className="text-[11px] text-[#76A889] font-medium">or</span>
            <div className="h-px bg-[rgba(30,70,50,0.1)] flex-1"></div>
          </div>
          
          <p className="text-center text-[13px] text-[#5A7367] font-medium mt-6">
            New to Bhūniti? <a href="#" className="text-[#2E7355] font-bold hover:underline">Create account</a>
          </p>

          <div className="mt-8 flex items-center justify-center gap-1.5 text-[#76A889]">
            <Shield size={12} />
            <p className="text-[10px] font-medium uppercase tracking-wider">
              Your information is encrypted and secure
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
