import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, Zap, Globe, ArrowRight, Server, ShieldCheck, 
  X, Lock, Unlock, Radio, Terminal, Cpu, MapPin 
} from 'lucide-react';

const LandingPage = ({ onEnter }) => {
  const [time, setTime] = useState(new Date().toLocaleString());
  const [userInfo, setUserInfo] = useState({ ip: "127.0.0.1", city: "Locating..." });

  // --- CORE HEALTH STATES ---
  const [isSimulating, setIsSimulating] = useState(false);
  const [healthProgress, setHealthProgress] = useState(94); 
  const [statusText, setStatusText] = useState("99.2% Stable");

  // --- AES POPUP STATES ---
  const [showSecurity, setShowSecurity] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [decryptionStep, setDecryptionStep] = useState(0);
  const [dynamicLogs, setDynamicLogs] = useState([]);

  // --- LIVE PULSE & SIGNAL STATES ---
  const [metrics, setMetrics] = useState({ rps: 1420, latency: 18.4 });
  const [showPulseModal, setShowPulseModal] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date().toLocaleString()), 1000);
    
    fetch('https://api.ipify.org?format=json')
      .then(res => res.json())
      .then(data => setUserInfo(prev => ({ ...prev, ip: data.ip })))
      .catch(() => console.log("IP fetch failed"));

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const response = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`
            );
            const data = await response.json();
            setUserInfo(prev => ({ 
              ...prev, 
              city: data.city || data.locality || "Unknown Node" 
            }));
          } catch (err) {
            setUserInfo(prev => ({ ...prev, city: "Durgapur" }));
          }
        },
        () => {
          fetch('https://ipapi.co/json/')
            .then(res => res.json())
            .then(data => setUserInfo(prev => ({ ...prev, city: data.city || "West Bengal" })));
        }
      );
    }

    const pulseTimer = setInterval(() => {
      const now = new Date().getTime();
      const wave = Math.sin(now / 2000) * 300 + 1500; 
      const localLag = (window.performance.now() % 5) + 12;
      setMetrics({ rps: Math.floor(wave), latency: localLag.toFixed(1) });
    }, 1200);

    return () => { clearInterval(timer); clearInterval(pulseTimer); };
  }, []);

  const runTestSequence = () => {
    setIsSimulating(true);
    setHealthProgress(0);
    setStatusText("Analyzing Cluster...");
    let current = 0;
    const interval = setInterval(() => {
      current += Math.floor(Math.random() * 8) + 3;
      if (current >= 94) {
        clearInterval(interval);
        setHealthProgress(94);
        setStatusText("99.2% Stable");
        setIsSimulating(false);
      } else { setHealthProgress(current); }
    }, 80);
  };

  const startDecryption = () => {
    setIsDecrypting(true);
    setDecryptionStep(0);
    const now = new Date();
    const formatTime = (date) => date.toTimeString().split(' ')[0];

    const freshLogs = [
      { time: formatTime(now), event: "AUTH_SUCCESS", ip: userInfo.ip, action: "ALLOW" },
      { time: formatTime(new Date(now - 12000)), event: "GATEWAY_PING", ip: "10.0.0.42", action: "STABLE" },
      { time: formatTime(new Date(now - 35000)), event: "SSL_HANDSHAKE", ip: "172.16.0.5", action: "ENCRYPTED" },
    ];
    setDynamicLogs(freshLogs);

    let i = 0;
    const stepInterval = setInterval(() => {
      i++;
      setDecryptionStep(i);
      if (i >= 3) {
        clearInterval(stepInterval);
        setTimeout(() => setIsDecrypting(false), 800);
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden selection:bg-[#E50914]">
      
      {/* NAVIGATION */}
      <nav className="flex items-center justify-between px-12 py-8 max-w-[1400px] mx-auto border-b border-white/5 bg-black/20 backdrop-blur-md sticky top-0 z-[50]">
        <div className="flex items-center gap-2">
          <Activity className="text-[#E50914] w-8 h-8" />
          <span className="text-2xl font-black uppercase tracking-tighter">SHUVAM'S-NODE</span>
        </div>

        <div className="hidden md:flex items-center gap-6">
          <div className="flex flex-col items-end">
            <div className="flex items-center gap-2 text-emerald-400 font-mono text-[10px] uppercase tracking-widest">
              <MapPin size={12} />
              <span className="animate-pulse">{userInfo.city}</span>
            </div>
            <div className="text-gray-500 font-mono text-[9px] uppercase tracking-tighter">
              Authorized Operative: Shuvam De Sarkar
            </div>
          </div>
          <div className="bg-white/5 border border-white/10 px-5 py-2.5 rounded-md font-mono text-[11px] text-emerald-400">
            {time}
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <header className="pt-20 pb-32 text-center max-w-[1000px] mx-auto px-6">
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-7xl md:text-8xl font-black tracking-tighter leading-none mb-8 uppercase">
          Zero Lag. <span className="text-[#E50914]">Engineered by Shuvam.</span>
        </motion.h1>
        <button onClick={onEnter} className="group bg-[#E50914] px-12 py-6 rounded-sm font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 mx-auto hover:bg-white hover:text-black transition-all">
          Initiate Protocol <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </header>

      {/* BENTO GRID */}
      <section className="px-6 max-w-[1400px] mx-auto pb-24">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Core Health */}
          <div className={`md:col-span-2 bg-[#141414] border rounded-3xl p-10 relative overflow-hidden transition-all duration-700 ${isSimulating ? 'border-emerald-500/40' : 'border-white/5'}`}>
            <Server className={`${isSimulating ? 'text-emerald-500 animate-pulse' : 'text-[#E50914]'} mb-6`} size={40} />
            <h3 className="text-3xl font-bold mb-4 uppercase italic tracking-tighter">Core Health</h3>
            <div className="space-y-4">
                <div className="flex justify-between items-center text-[10px] font-black uppercase text-gray-500 tracking-widest">
                    <span>Cluster Response</span>
                    <span className="text-emerald-500">{statusText}</span>
                </div>
                <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                    <motion.div animate={{ width: `${healthProgress}%` }} className="bg-emerald-500 h-full shadow-[0_0_10px_#10b981]" />
                </div>
            </div>
          </div>

          {/* STABLE 3D VISUALIZER CARD */}
          <div onClick={() => setShowPulseModal(true)} className="bg-[#141414] border border-white/5 rounded-3xl p-8 flex flex-col justify-between group hover:border-emerald-500/30 transition-all cursor-pointer active:scale-95 overflow-hidden">
            <div className="flex justify-between items-start">
              <div className="flex flex-col">
                <Radio className="text-emerald-500 animate-pulse mb-2" size={24} />
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest font-mono">Signal_v4</span>
              </div>
              
              {/* CSS-BASED BAR VISUALIZER (Zero Errors) */}
              <div className="flex items-end gap-1 h-16 mt-2 pr-4" style={{ transform: 'skewY(-12deg) rotateX(15deg)' }}>
                {[...Array(8)].map((_, i) => (
                    <motion.div
                        key={i}
                        animate={{ height: [`${30 + Math.random() * 40}%`, `${10 + Math.random() * 80}%`, `${40}%`] }}
                        transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.1, ease: "easeInOut" }}
                        className="w-1.5 rounded-full"
                        style={{ background: 'linear-gradient(to top, #065f46, #10b981)' }}
                    />
                ))}
              </div>
            </div>
            
            <div className="mt-4">
              <p className="text-4xl font-black italic text-white leading-none tracking-tighter">{metrics.rps.toLocaleString()}</p>
              <div className="flex justify-between items-center mt-1">
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Requests / Sec</p>
                <span className="text-[10px] font-black text-emerald-400">{metrics.latency}ms</span>
              </div>
            </div>
          </div>

          {/* Security Card */}
          <motion.div 
            onClick={() => { setShowSecurity(true); startDecryption(); }} 
            whileHover={{ scale: 1.02, borderColor: "rgba(16, 185, 129, 0.4)" }}
            whileTap={{ scale: 0.98 }}
            className="bg-[#141414] border border-white/5 rounded-3xl p-8 flex flex-col items-center justify-center group cursor-pointer relative overflow-hidden transition-all"
          >
            <ShieldCheck className="text-emerald-500 mb-4 group-hover:scale-110 transition-transform" size={36} />
            <p className="text-3xl font-black italic text-white group-hover:text-emerald-400">AES</p>
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">View Logs</span>
          </motion.div>

          {/* Connection Bar */}
          <div className="md:col-span-4 bg-gradient-to-r from-[#141414] to-black border border-white/5 rounded-3xl p-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                <Zap className="text-amber-500" size={24} />
              </div>
              <h3 className="text-xl font-bold uppercase italic tracking-tight text-white leading-none">Run a connection simulation?</h3>
            </div>
            <button onClick={runTestSequence} disabled={isSimulating} className={`px-10 py-4 rounded-full text-[11px] font-black uppercase tracking-[0.2em] transition-all border ${isSimulating ? 'bg-emerald-500 text-black border-emerald-500' : 'bg-white/5 border-white/10 hover:bg-white hover:text-black'}`}>
              {isSimulating ? 'Diagnostic Running...' : 'Execute Test Sequence'}
            </button>
          </div>
        </div>
      </section>

      {/* AES MODAL */}
      <AnimatePresence>
        {showSecurity && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-6">
            <motion.div initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 30 }} className="bg-[#0f0f0f] w-full max-w-3xl rounded-[40px] p-10 border border-white/10 relative shadow-[0_0_50px_rgba(16,185,129,0.1)] flex flex-col md:flex-row gap-10">
              <button onClick={() => setShowSecurity(false)} className="absolute top-8 right-8 text-gray-500 hover:text-white transition-colors"><X size={24} /></button>
              <div className="md:w-1/3 flex flex-col justify-between border-b md:border-b-0 md:border-r border-white/10 pb-8 md:pb-0 md:pr-10">
                <div>
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 border transition-colors ${isDecrypting ? 'bg-amber-500/10 border-amber-500/20 text-amber-500' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-500'}`}>
                    {isDecrypting ? <Cpu className="animate-spin" size={32} /> : <ShieldCheck size={32} />}
                  </div>
                  <h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">Security Vault</h2>
                </div>
                <div className="space-y-4 mt-10">
                  {["Initializing Handshake...", "Validating RSA-4096 Keys...", "Decrypting AES Payload...", "Finalizing Secure Stream..."].map((label, idx) => (
                    <div key={idx} className={`flex items-center gap-3 text-[10px] font-bold uppercase transition-opacity ${decryptionStep >= idx ? 'opacity-100' : 'opacity-20'}`}>
                      <div className={`w-2 h-2 rounded-full ${decryptionStep > idx ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                      <span className={decryptionStep > idx ? 'text-emerald-500' : 'text-white'}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="md:w-2/3">
                <div className="flex items-center gap-2 mb-6 text-gray-500 font-mono text-[10px]"><Terminal size={14} /><span>OUTPUT_STREAM: {isDecrypting ? "PROCESSING..." : "READY"}</span></div>
                <div className="space-y-3 font-mono">
                  {!isDecrypting && dynamicLogs.map((log, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
                      <div className="flex gap-4 items-center">
                        <span className="text-[10px] text-gray-600">{log.time}</span>
                        <span className="text-xs font-bold text-white uppercase">{log.event}</span>
                      </div>
                      <span className="text-[8px] font-black bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded border border-emerald-500/20">{log.action}</span>
                    </div>
                  ))}
                  {!isDecrypting && (
                    <button onClick={() => setShowSecurity(false)} className="bg-white text-black font-black uppercase py-4 rounded-2xl text-[10px] hover:bg-[#E50914] hover:text-white transition-all w-full mt-4">Close Access Panel</button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TELEMETRY MODAL */}
      <AnimatePresence>
        {showPulseModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-6">
            <motion.div initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} className="bg-[#0f0f0f] w-full max-w-2xl rounded-[40px] p-10 border border-white/10 relative">
              <button onClick={() => setShowPulseModal(false)} className="absolute top-8 right-8 text-gray-500 hover:text-white transition-colors"><X size={24} /></button>
              <div className="flex items-center gap-4 mb-8">
                <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20"><Activity className="text-emerald-500" size={32} /></div>
                <div><h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">Live Telemetry</h2></div>
              </div>
              <div className="bg-black/50 border border-white/5 rounded-2xl p-6 font-mono text-[11px] h-48 overflow-hidden relative">
                <div className="space-y-2 opacity-80 text-emerald-500">
                  <p>{`> [INFRA] INBOUND_GET: /api/status - 200 OK (${metrics.latency}ms)`}</p>
                  <p className="text-blue-500">{`> [INFRA] SOCKET_OPEN: Connection Stable`}</p>
                  <motion.div animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-2 h-4 bg-emerald-500 inline-block" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] to-transparent pointer-events-none" />
              </div>
              <button onClick={() => setShowPulseModal(false)} className="w-full mt-8 bg-white text-black font-black uppercase py-4 rounded-2xl text-[10px] hover:bg-emerald-500 hover:text-white transition-all">Return to Console</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LandingPage;