import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, Plus, X, PlayCircle, History, RefreshCw, 
  LogOut, ChevronLeft, ChevronRight, ArrowLeft, 
  Zap, ShieldCheck, CheckCircle2, AlertCircle, Download, Bell, BellOff, FileText, Search 
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import 'swiper/css';
import 'swiper/css/navigation';

// --- SUB-COMPONENT: DETAILED ANALYTICS ---
const EndpointDetails = ({ log, onBack }) => {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="pt-32 px-12 max-w-[1200px] mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-gray-500 hover:text-white mb-8 uppercase text-[10px] font-black tracking-widest transition-all">
        <ArrowLeft size={14} /> Back to Global Overview
      </button>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-[#1c1c1c] border border-white/5 p-10 rounded-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-4 mb-4">
               <img src={`https://www.google.com/s2/favicons?domain=${log.url}&sz=128`} className="w-12 h-12 rounded-lg" alt="" />
               <h2 className="text-5xl font-black tracking-tighter uppercase italic">{log.name}</h2>
            </div>
            <p className="text-gray-500 font-mono text-xs">{log.url}</p>
          </div>
          <div className="text-right">
            <span className={`px-4 py-2 rounded-full text-[10px] font-black border ${log.status === 'UP' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
              SYSTEM_{log.status}
            </span>
          </div>
        </div>
        <div className="bg-[#1c1c1c] border border-white/5 p-10 rounded-sm flex flex-col items-center justify-center relative overflow-hidden">
           <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-white/5" />
                <motion.circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="364" initial={{ strokeDashoffset: 364 }} animate={{ strokeDashoffset: 364 - (364 * 0.99) }} className="text-emerald-500" />
              </svg>
              <span className="absolute text-2xl font-black italic">99.9%</span>
           </div>
           <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mt-4">Node Reliability</p>
        </div>
        {[
          { label: 'Current Latency', val: `${log.time}ms`, icon: Zap, color: 'text-cyan-400' },
          { label: 'Fastest Response', val: `${log.minTime}ms`, icon: Activity, color: 'text-emerald-400' },
          { label: 'Security Layer', val: 'TLS 1.3', icon: ShieldCheck, color: 'text-indigo-400' },
        ].map((stat, i) => (
          <div key={i} className="bg-[#1c1c1c] border border-white/5 p-8 rounded-sm">
            <stat.icon size={20} className={`${stat.color} mb-4`} />
            <p className="text-[10px] font-black uppercase text-gray-500 tracking-widest mb-1">{stat.label}</p>
            <p className={`text-3xl font-black italic tracking-tighter ${stat.color}`}>{stat.val}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const Dashboard = ({ onBack }) => {
  const [view, setView] = useState('list');
  const [selectedSite, setSelectedSite] = useState(null);
  const [liveLogs, setLiveLogs] = useState([]);
  const [historyLogs, setHistoryLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState(""); // --- NEW: Search State ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(null); 
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [newSite, setNewSite] = useState({ name: '', url: '', region: 'GLOBAL', type: 'HTTPS' });

  // --- LOGIC: CALCULATION & FILTERING ---
  const { activeCount, healthPercent, averageLatency, upNodes, downNodes, filteredHistory } = useMemo(() => {
    const total = liveLogs.length;
    const up = liveLogs.filter(n => n.status === 'UP');
    const down = liveLogs.filter(n => n.status !== 'UP');
    const health = total > 0 ? Math.round((up.length / total) * 100) : 100;
    const avg = total > 0 ? Math.round(liveLogs.reduce((acc, curr) => acc + curr.time, 0) / total) : 0;
    
    // Filtering history based on search
    const filtered = historyLogs.filter(log => 
      log.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      log.url.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return { activeCount: total, healthPercent: health, averageLatency: avg, upNodes: up, downNodes: down, filteredHistory: filtered };
  }, [liveLogs, historyLogs, searchTerm]);

  // --- FUNCTIONALITY: AUTO PDF GENERATION ---
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("NEXUS-NODE: System Uptime Report", 14, 22);
    doc.setFontSize(10);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    doc.text(`Overall System Health: ${healthPercent}%`, 14, 36);

    const tableData = historyLogs.map(l => [l.timestamp, l.name, l.url, l.status, `${l.time}ms`, l.region]);
    
    autoTable(doc, {
      startY: 45,
      head: [['Timestamp', 'Node Name', 'URL', 'Status', 'Latency', 'Region']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [229, 9, 20] } // Netflix Red
    });

    doc.save(`NexusNode_Report_${Date.now()}.pdf`);
  };

  // --- FUNCTIONALITY: EXPORT CSV ---
  const exportCSV = () => {
    const headers = "Timestamp,Name,URL,Status,Latency,Region\n";
    const rows = historyLogs.map(l => `${l.timestamp},${l.name},${l.url},${l.status},${l.time}ms,${l.region}\n`).join("");
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'nexus_logs.csv'; a.click();
  };

  const fetchLogs = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/logs');
      const newData = res.data.live || [];
      
      if (notificationsEnabled) {
        newData.forEach(newNode => {
          const oldNode = liveLogs.find(o => o.name === newNode.name);
          if (oldNode && oldNode.status === 'UP' && newNode.status !== 'UP') {
            new Notification(`CRITICAL: ${newNode.name} is Offline!`);
          }
        });
      }
      setLiveLogs(newData);
      setHistoryLogs(res.data.history || []);
    } catch (e) { console.error("Sync Error"); }
  };

  const handleManualRefresh = async (name) => {
    setRefreshing(name);
    try {
      await axios.get(`http://localhost:5000/api/refresh/${name}`);
      await fetchLogs();
    } catch (e) { console.error("Refresh failed"); }
    setTimeout(() => setRefreshing(null), 1000);
  };

  const handleAddSite = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/sites', newSite);
    setIsModalOpen(false);
    setNewSite({ name: '', url: '', region: 'GLOBAL', type: 'HTTPS' });
    fetchLogs();
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, [notificationsEnabled, liveLogs]);

  return (
    <div className="min-h-screen bg-[#141414] text-white font-sans overflow-x-hidden selection:bg-[#E50914]">
      
      {/* NAV */}
      <nav className="fixed top-0 w-full z-[100] bg-gradient-to-b from-black via-black/80 to-transparent p-6 px-12 flex items-center justify-between backdrop-blur-sm border-b border-white/5">
        <div className="flex items-center gap-2">
            <Activity className="text-[#E50914] w-8 h-8" />
            <h1 className="text-2xl font-black tracking-tighter text-[#E50914]">NEXUS-NODE</h1>
        </div>
        <div className="flex items-center gap-4">
            <button onClick={() => setNotificationsEnabled(!notificationsEnabled)} className={`p-2 rounded-full border border-white/10 ${notificationsEnabled ? 'text-emerald-500 bg-emerald-500/10' : 'text-gray-500'}`}>
                <Bell size={18} />
            </button>
            <button onClick={view === 'details' ? () => setView('list') : onBack} className="text-[10px] font-black uppercase text-gray-500 hover:text-white transition-all px-4">
               {view === 'details' ? 'Close Node' : 'Exit Console'}
            </button>
            <button onClick={() => setIsModalOpen(true)} className="bg-[#E50914] px-5 py-2.5 rounded text-[10px] font-black uppercase tracking-widest shadow-lg">
                <Plus size={14} className="inline mr-2" /> Add Endpoint
            </button>
        </div>
      </nav>

      <AnimatePresence mode="wait">
        {view === 'list' ? (
          <motion.main key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pt-36 pb-24 px-12 max-w-[1800px] mx-auto">
            
            {/* STATS */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
              {[
                { label: 'Active Endpoints', val: activeCount, color: 'text-white' },
                { label: 'System Health', val: `${healthPercent}%`, color: healthPercent < 100 ? 'text-[#E50914]' : 'text-emerald-400' },
                { label: 'Avg Latency', val: `${averageLatency}ms`, color: 'text-cyan-400' },
                { label: 'SSL Protocol', val: 'SECURE', color: 'text-indigo-400' },
              ].map((stat, i) => (
                <div key={i} className="bg-[#1c1c1c] border border-white/5 p-6 rounded-sm shadow-xl">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-2">{stat.label}</p>
                  <motion.p key={stat.val} initial={{ y: 5, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className={`text-3xl font-black italic tracking-tighter ${stat.color}`}>{stat.val}</motion.p>
                </div>
              ))}
            </div>

            {/* LIVE PULSE */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
                <div className="bg-[#1c1c1c]/50 border border-emerald-500/10 p-6 rounded-sm">
                    <div className="flex items-center gap-2 mb-6"><CheckCircle2 className="text-emerald-500" size={18} /><h3 className="text-xs font-black uppercase tracking-widest text-emerald-500">Operational Cluster</h3></div>
                    <div className="flex flex-wrap gap-3">
                        {upNodes.map((node) => (
                            <div key={node.name} className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-[10px] font-black uppercase">{node.name}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="bg-[#1c1c1c]/50 border border-red-500/10 p-6 rounded-sm">
                    <div className="flex items-center gap-2 mb-6"><AlertCircle className="text-[#E50914]" size={18} /><h3 className="text-xs font-black uppercase tracking-widest text-[#E50914]">Critical Outages</h3></div>
                    <div className="flex flex-wrap gap-3">
                        {downNodes.length > 0 ? downNodes.map((node) => (
                            <div key={node.name} className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-full">
                                <div className="w-1.5 h-1.5 rounded-full bg-[#E50914]" />
                                <span className="text-[10px] font-black uppercase">{node.name}</span>
                            </div>
                        )) : <p className="text-[10px] text-gray-600 italic">No node failures</p>}
                    </div>
                </div>
            </section>

            {/* SWIPER */}
            <section className="mb-10 flex items-center gap-3">
              <PlayCircle className="text-[#E50914]" size={20} />
              <h2 className="text-xl font-bold uppercase tracking-tight italic">Global Latency Streams</h2>
            </section>

            <section className="relative overflow-visible mb-20 group/slider">
              <button className="nav-prev absolute -left-12 top-0 bottom-0 z-50 w-12 bg-black/50 opacity-0 group-hover/slider:opacity-100 flex items-center justify-center transition-all"><ChevronLeft size={40}/></button>
              <button className="nav-next absolute -right-12 top-0 bottom-0 z-50 w-12 bg-black/50 opacity-0 group-hover/slider:opacity-100 flex items-center justify-center transition-all"><ChevronRight size={40}/></button>
              <Swiper modules={[Navigation]} spaceBetween={15} slidesPerView={1.3} navigation={{ prevEl: '.nav-prev', nextEl: '.nav-next' }}
                breakpoints={{ 640: { slidesPerView: 2.3 }, 1024: { slidesPerView: 4.3 }, 1440: { slidesPerView: 5.5 } }} className="!overflow-visible">
                {liveLogs.map((log, i) => (
                  <SwiperSlide key={i} className="py-10">
                    <motion.div onClick={() => { setSelectedSite(log); setView('details'); }} whileHover={{ scale: 1.35, zIndex: 100 }} 
                      className="relative aspect-video bg-[#1c1c1c] rounded-sm shadow-2xl group border border-white/5 overflow-hidden cursor-pointer">
                      <div className={`h-1 w-full ${log.status === 'UP' ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-[#E50914]'}`}></div>
                      <div className="p-5 h-full flex flex-col justify-center items-center relative text-center">
                        <img src={`https://www.google.com/s2/favicons?domain=${log.url}&sz=64`} alt="" className="absolute top-3 right-3 w-4 h-4 bg-white rounded p-0.5" />
                        <p className={`text-4xl font-black tracking-tighter ${log.time < 150 ? 'text-emerald-400' : 'text-amber-400'}`}>{log.time}<span className="text-lg font-bold">ms</span></p>
                        <p className="text-[10px] font-black text-cyan-500 uppercase tracking-widest mt-1">{log.name}</p>
                        <button onClick={(e) => { e.stopPropagation(); handleManualRefresh(log.name); }} className="absolute bottom-3 right-3 p-1.5 bg-white/5 rounded-full border border-white/10 opacity-0 group-hover:opacity-100 transition-all">
                          <RefreshCw size={12} className={refreshing === log.name ? 'animate-spin text-[#E50914]' : 'text-gray-400'} />
                        </button>
                      </div>
                    </motion.div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </section>

            {/* AUDIT + SEARCH + EXPORT */}
            <section className="mt-16">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 border-b border-white/10 pb-6 gap-4">
                <div className="flex items-center gap-3"><History className="text-indigo-500" size={24} /><h2 className="text-2xl font-black tracking-tighter uppercase italic">Historical Performance Audit</h2></div>
                
                <div className="flex items-center gap-4">
                    {/* Search Field */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={14} />
                        <input 
                            type="text" placeholder="Search logs..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 text-[10px] uppercase font-black tracking-widest focus:ring-1 ring-[#E50914] outline-none w-48 transition-all focus:w-64"
                        />
                    </div>
                    {/* Export Options */}
                    <div className="flex gap-2">
                        <button onClick={exportCSV} className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-colors bg-white/5 px-3 py-2 rounded border border-white/5">
                            <Download size={12} /> CSV
                        </button>
                        <button onClick={exportPDF} className="flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-gray-500 hover:text-[#E50914] transition-colors bg-white/5 px-3 py-2 rounded border border-white/5">
                            <FileText size={12} /> PDF Report
                        </button>
                    </div>
                </div>
              </div>

              <div className="bg-[#181818] rounded-lg border border-white/5 overflow-hidden shadow-2xl">
                <div className="grid grid-cols-5 bg-white/5 p-4 text-[10px] font-black text-gray-500 uppercase tracking-widest border-b border-white/5">
                  <span>Timestamp</span><span>Node</span><span>Status</span><span>Region</span><span className="text-right">Latency</span>
                </div>
                <div className="max-h-[450px] overflow-y-auto custom-scrollbar">
                  {filteredHistory.length > 0 ? filteredHistory.map((log, i) => (
                    <div key={i} className="grid grid-cols-5 p-4 border-b border-white/5 items-center hover:bg-white/5 transition-all group">
                      <span className="text-[11px] font-mono text-gray-600">[{log.timestamp}]</span>
                      <span className="text-sm font-bold text-gray-200 group-hover:text-white">{log.name}</span>
                      <div><span className={`text-[9px] font-black px-2 py-1 rounded-sm border ${log.status === 'UP' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>{log.status}</span></div>
                      <span className="text-[10px] font-bold text-gray-500 uppercase">{log.region}</span>
                      <div className="text-right font-black text-sm text-gray-300">{log.time}ms</div>
                    </div>
                  )) : (
                    <div className="p-10 text-center text-gray-600 text-xs font-black uppercase italic tracking-widest">No logs found matching "{searchTerm}"</div>
                  )}
                </div>
              </div>
            </section>
          </motion.main>
        ) : (
          <EndpointDetails key="details" log={selectedSite} onBack={() => setView('list')} />
        )}
      </AnimatePresence>

      {/* MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[200] bg-black/95 backdrop-blur-md flex items-center justify-center p-6">
            <div className="w-full max-w-sm bg-[#181818] p-10 rounded border border-white/10 relative">
              <button onClick={() => setIsModalOpen(false)} className="absolute top-6 right-6 text-gray-500 hover:text-white"><X /></button>
              <h2 className="text-2xl font-black mb-8 text-center uppercase tracking-tighter italic">Add New Endpoint</h2>
              <form onSubmit={handleAddSite} className="space-y-5">
                <input required value={newSite.name} onChange={e => setNewSite({...newSite, name: e.target.value})} type="text" placeholder="Endpoint Name" className="w-full bg-[#333] border-none rounded p-3 text-sm focus:ring-1 ring-[#E50914] outline-none" />
                <input required value={newSite.url} onChange={e => setNewSite({...newSite, url: e.target.value})} type="url" placeholder="Connection URL" className="w-full bg-[#333] border-none rounded p-3 text-sm focus:ring-1 ring-[#E50914] outline-none" />
                <button type="submit" className="w-full bg-[#E50914] py-3.5 rounded font-black text-xs uppercase tracking-[0.2em] mt-4 shadow-lg hover:bg-[#b90710]">Confirm Connection</button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #333; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #E50914; }
      `}</style>
    </div>
  );
};

export default Dashboard;