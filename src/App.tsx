import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  Shield, 
  CloudLightning, 
  Navigation, 
  AlertCircle, 
  Phone, 
  Map as MapIcon, 
  Activity,
  Search,
  ChevronRight,
  Clock,
  CheckCircle2,
  XCircle,
  Bell,
  Terminal,
  Zap,
  FileText,
  User,
  Cpu,
  Wind,
  CloudRain,
  Sun,
  Settings,
  Database
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { geminiService } from './services/geminiService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { District, SurgeMode, DistrictStatus, Report } from './types';
import { DISTRICTS, WEATHER_CONDITIONS } from './constants';

import { 
  MapContainer, 
  TileLayer, 
  Marker, 
  Popup, 
  Circle,
  Polyline,
  Polygon,
  Tooltip,
  useMap,
  useMapEvents
} from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet icon issue
import 'leaflet/dist/leaflet.css';
// @ts-ignore
import markerIcon from 'leaflet/dist/images/marker-icon.png';
// @ts-ignore
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

// --- Combined Component: Intercept AI (Smart-Switch) ---
const InterceptAI = ({ 
  onReportProcessed, 
  onStatsUpdate,
  districtStatuses
}: { 
  onReportProcessed?: (report: Report) => void, 
  onStatsUpdate?: (diverted: boolean, bySurge: boolean) => void,
  districtStatuses: DistrictStatus[]
}) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [simCount, setSimCount] = useState(10);

  const triageSingle = async (text: string) => {
    const logId = Date.now() + Math.random();
    const receiveTime = new Date().toLocaleTimeString();
    
    try {
      const result = await geminiService.triageReport(text);
      
      let isEmergency = result.isEmergency;
      let divertedBySurge = false;

      const anySurgeActive = districtStatuses.some(d => d.isSurgeActive);
      
      if (anySurgeActive && result.isWeatherRelated && isEmergency) {
        if (result.priority !== 'High') {
          isEmergency = false;
          divertedBySurge = true;
        }
      }

      const report: Report = {
        id: logId,
        text,
        receiveTime,
        ...result,
        isEmergency,
        divertedBySurge,
        processedTime: new Date().toLocaleTimeString()
      };

      if (onStatsUpdate) onStatsUpdate(!isEmergency, divertedBySurge);
      if (onReportProcessed) onReportProcessed(report);
    } catch (error) {
      console.error("Triage failed", error);
    }
  };

  const handleTriage = async () => {
    if (!input.trim()) return;
    setLoading(true);
    await triageSingle(input);
    setInput('');
    setLoading(false);
  };

  const handleSimulateBatch = async () => {
    setLoading(true);
    const samples = [
      "I see a car accident on 5th and Main, looks like someone is hurt.",
      "There's a large pothole in front of my driveway on Pine Street.",
      "Someone is trying to break into the store across the street!",
      "I hear gunshots coming from the park nearby.",
      "The trash hasn't been picked up on my street for two weeks.",
      "A building is on fire near the downtown square!",
      "My neighbor's dog is barking too loud again.",
      "I found a lost wallet on the sidewalk.",
      "There's a suspicious person loitering near the bank.",
      "The street light is flickering and it's dark here."
    ];
    
    for (let i = 0; i < simCount; i++) {
      const sample = samples[i % samples.length];
      triageSingle(sample);
      await new Promise(r => setTimeout(r, 400));
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full min-h-0 overflow-hidden">
      <div className="flex flex-col flex-1 min-h-0 bg-[#1A1D23]/30 rounded-2xl border border-gray-800/50 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-800/50 flex items-center gap-2 shrink-0">
          <Terminal size={14} className="text-emerald-500" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Ingestion Control</span>
        </div>
        
        <div className="flex-1 p-4 space-y-4 overflow-y-auto custom-scrollbar">
          
          {/* Simulation Section */}
          <div className="p-3 bg-emerald-900/10 border border-emerald-900/30 rounded-xl flex flex-col sm:flex-row gap-3 items-center">
            <div className="flex-1">
              <label className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block mb-0.5">Simulate Real-time 911 Calls</label>
              <p className="text-[9px] text-gray-400 leading-tight">
                Enter a number to generate random emergency and non-emergency messages for a live demo of the AI triage engine.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <input 
                type="number"
                value={simCount}
                onChange={(e) => setSimCount(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-14 bg-[#0F1115] border border-gray-800 rounded px-2 py-1.5 text-[11px] text-white outline-none font-mono focus:border-emerald-500/50"
              />
              <button 
                onClick={handleSimulateBatch}
                disabled={loading}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[9px] font-bold uppercase tracking-wider rounded transition-all disabled:opacity-50 flex items-center gap-1.5"
              >
                {loading ? "Simulating..." : "Simulate"}
                <Zap size={12} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4 py-1">
            <div className="h-[1px] flex-1 bg-gray-800/50"></div>
            <span className="text-[8px] text-gray-600 uppercase font-bold tracking-widest">OR</span>
            <div className="h-[1px] flex-1 bg-gray-800/50"></div>
          </div>

          {/* Manual Entry Section */}
          <div className="space-y-2">
            <div className="flex flex-col gap-0.5">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Manual Transcript Entry</label>
              <p className="text-[9px] text-gray-500">Test the AI with your own custom 911 call transcript.</p>
            </div>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. 'There is a car accident on 5th avenue...'"
              className="w-full h-16 p-2 bg-[#0F1115] rounded-xl border border-gray-800 text-[11px] text-gray-200 outline-none focus:border-emerald-500/50 transition-all resize-none font-mono"
            />
            <button 
              onClick={handleTriage}
              disabled={loading || !input.trim()}
              className="w-full py-2 bg-[#252932] hover:bg-[#2F343F] border border-gray-700 text-white text-[9px] font-bold uppercase tracking-wider rounded-lg transition-all disabled:opacity-50"
            >
              {loading ? "Processing..." : "Triage Transcript"}
            </button>
          </div>
          
          <div className="p-3 bg-[#0F1115] rounded-xl border border-gray-800 mt-2">
            <div className="flex justify-between items-center mb-2 pb-2 border-b border-gray-800/50">
              <span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">Impact Projection</span>
              <div className="flex items-center gap-1.5">
                <Activity size={10} className="text-emerald-500" />
                <span className="text-[9px] font-mono text-emerald-500">
                  {((simCount / 40000) * 100).toFixed(4)}% Annual Load
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-0.5">
                <span className="text-[8px] text-gray-600 uppercase font-bold block">Human Baseline</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-bold text-red-500/80 font-mono">{simCount}</span>
                  <span className="text-[8px] text-gray-600 uppercase">Tasks</span>
                </div>
              </div>
              <div className="space-y-0.5 border-l border-gray-800 pl-4">
                <span className="text-[8px] text-emerald-500/70 uppercase font-bold block">AI Efficiency</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-bold text-emerald-500 font-mono">{Math.round(simCount * 0.75)}</span>
                  <span className="text-[8px] text-gray-600 uppercase">Tasks</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Crisis Surge Control Component ---
const CrisisSurgeControl = ({ 
  districtStatuses, 
  onUpdateDistrict 
}: { 
  districtStatuses: DistrictStatus[], 
  onUpdateDistrict: (name: District, updates: Partial<DistrictStatus>) => void 
}) => {
  const getWeatherIcon = (weather: string) => {
    switch (weather) {
      case 'Clear': return <Sun size={14} className="text-amber-400" />;
      case 'Rain': return <CloudRain size={14} className="text-blue-400" />;
      case 'Storm': return <CloudLightning size={14} className="text-purple-400" />;
      case 'Flood': return <AlertCircle size={14} className="text-red-500" />;
      default: return <Sun size={14} />;
    }
  };

  return (
    <div className="glass-card p-4 border-amber-500/20 flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between mb-4 shrink-0">
        <div className="flex items-center gap-2">
          <Wind size={16} className="text-amber-500" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-500">Crisis Surge Control</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[8px] text-gray-500 uppercase font-bold">Montgomery, AL</span>
          <Settings size={12} className="text-gray-600" />
        </div>
      </div>

      <div className="space-y-3 overflow-y-auto custom-scrollbar pr-1">
        {districtStatuses.map((district) => (
          <div key={district.name} className="flex flex-col p-3 bg-[#0F1115] rounded-xl border border-gray-800 gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#1A1D23] flex-shrink-0 flex items-center justify-center border border-gray-700">
                  {getWeatherIcon(district.weather)}
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold text-white block truncate">{district.name}</span>
                  <span className="text-[8px] text-gray-500 uppercase truncate">Weather: {district.weather}</span>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[7px] text-gray-500 uppercase font-bold mb-1">Surge Crisis Flag</span>
                <div className={cn(
                  "px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-tighter",
                  district.isSurgeActive 
                    ? "bg-red-500/20 text-red-500 border border-red-500/30 animate-pulse" 
                    : "bg-gray-800 text-gray-500 border border-gray-700"
                )}>
                  {district.isSurgeActive ? 'CRISIS ON' : 'OFF'}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-gray-800/50">
              <span className="text-[8px] text-gray-500 uppercase font-bold">Override Control</span>
              <div className="flex bg-[#1A1D23] rounded-md p-0.5 border border-gray-800">
                {(['OFF', 'AUTO', 'ON'] as SurgeMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => onUpdateDistrict(district.name, { surgeMode: mode })}
                    className={cn(
                      "px-2 py-0.5 text-[7px] font-bold rounded transition-all min-w-[36px]",
                      district.surgeMode === mode 
                        ? "bg-amber-600 text-white shadow-lg shadow-amber-900/20" 
                        : "text-gray-500 hover:text-gray-300"
                    )}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- System Comparison Animation Component ---
const SmartSwitchBar = ({ stats }: { stats: { total: number, diverted: number, surgeDiverted: number } }) => {
  const diversionRate = stats.total > 0 ? (stats.diverted / stats.total) * 100 : 0;

  return (
    <div className="mb-4">
      {/* Smart Switch System - Full Width Bar */}
      <div className="glass-card p-6 border-emerald-500/20 relative overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-900/20">
              <Zap size={18} className="text-white" />
            </div>
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-emerald-500">RapidIntel Smart Switch</h4>
              <p className="text-[10px] text-gray-500 uppercase tracking-widest">Active AI Triage & Diversion Engine</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-[10px] text-gray-500 uppercase font-bold block">System Status</span>
              <span className="text-xs font-mono text-emerald-500 font-bold">OPTIMIZED / ACTIVE</span>
            </div>
            <div className="h-8 w-[1px] bg-gray-800" />
            <div className="text-right">
              <span className="text-[10px] text-gray-500 uppercase font-bold block">AI Efficiency</span>
              <span className="text-xs font-mono text-white font-bold">{diversionRate.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h5 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">Baseline System (2026 Projected)</h5>
          <div className="flex items-center justify-between gap-4 sm:gap-8 relative h-20 bg-[#0F1115]/50 rounded-2xl border border-gray-800/50 px-4 sm:px-12">
            {/* 911 Ingest */}
            <div className="flex flex-col items-center gap-1 z-10 shrink-0">
              <div className="w-8 h-8 rounded-xl bg-[#1A1D23] flex items-center justify-center border border-gray-700 shadow-inner">
                <Phone size={14} className="text-gray-400" />
              </div>
              <span className="text-[7px] font-bold text-gray-500 uppercase tracking-widest">911 Ingest</span>
            </div>

            {/* Path to Human */}
            <div className="flex-1 relative flex flex-col items-center justify-center min-w-[40px]">
              <div className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-gray-800 to-transparent" />
              <motion.div 
                animate={{ x: [-40, 40], opacity: [0, 1, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                className="absolute flex items-center gap-1.5"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_white]" />
                <span className="text-[8px] font-bold text-white font-mono bg-[#1A1D23] px-1 rounded border border-gray-700">647,999</span>
              </motion.div>
            </div>

            {/* Human Operator */}
            <div className="flex flex-col items-center gap-1 z-10 shrink-0">
              <div className="w-8 h-8 rounded-xl bg-red-500/10 flex items-center justify-center border border-red-500/30 shadow-inner">
                <User size={14} className="text-red-500" />
              </div>
              <span className="text-[7px] font-bold text-red-500 uppercase tracking-widest">Human (100% Load)</span>
            </div>

            {/* Path from Human to Outcomes */}
            <div className="flex-1 relative flex flex-col items-center justify-center min-w-[40px]">
              <div className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-gray-800 to-transparent" />
              
              {/* To Emergency */}
              <motion.div 
                animate={{ x: [-20, 20], y: [-5, -15], opacity: [0, 1, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "linear", delay: 0.2 }}
                className="absolute flex items-center gap-1.5"
              >
                <div className="w-1 h-1 rounded-full bg-red-500 shadow-[0_0_8px_#EF4444]" />
                <span className="text-[7px] font-bold text-red-500 font-mono bg-[#1A1D23] px-1 rounded border border-red-500/30">48.175%</span>
              </motion.div>

              {/* To Non-Emergency */}
              <motion.div 
                animate={{ x: [-20, 20], y: [5, 15], opacity: [0, 1, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "linear", delay: 0.6 }}
                className="absolute flex items-center gap-1.5"
              >
                <div className="w-1 h-1 rounded-full bg-gray-500 shadow-[0_0_8px_gray]" />
                <span className="text-[7px] font-bold text-gray-500 font-mono bg-[#1A1D23] px-1 rounded border border-gray-500/30">51.825%</span>
              </motion.div>
            </div>

            {/* Outcomes */}
            <div className="flex flex-col gap-1 z-10 shrink-0">
              <div className="flex items-center gap-1.5 bg-[#1A1D23] p-1 rounded-lg border border-gray-800 min-w-[90px]">
                <div className="w-5 h-5 rounded bg-red-500/10 flex items-center justify-center border border-red-500/20 shrink-0">
                  <AlertCircle size={10} className="text-red-500" />
                </div>
                <div className="min-w-0">
                  <span className="text-[6px] text-gray-400 font-bold uppercase block truncate">Emergency</span>
                  <span className="text-[7px] text-white font-mono truncate">312,172</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 bg-[#1A1D23] p-1 rounded-lg border border-gray-800 min-w-[90px]">
                <div className="w-5 h-5 rounded bg-gray-500/10 flex items-center justify-center border border-gray-500/20 shrink-0">
                  <CheckCircle2 size={10} className="text-gray-500" />
                </div>
                <div className="min-w-0">
                  <span className="text-[6px] text-gray-500 font-bold uppercase block truncate">Non-Emergency</span>
                  <span className="text-[7px] text-white font-mono truncate">335,827</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          {/* Flow Visualization */}
          <div className="lg:col-span-2">
            <h5 className="text-[10px] font-bold uppercase tracking-wider text-emerald-500 mb-2">Smart Switch System (Live)</h5>
            <div className="flex items-center justify-between gap-4 sm:gap-8 relative h-24 bg-[#0F1115]/50 rounded-2xl border border-gray-800/50 px-4 sm:px-12">
              <div className="flex flex-col items-center gap-1 sm:gap-2 z-10 shrink-0">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-[#1A1D23] flex items-center justify-center border border-gray-700 shadow-inner">
                  <Phone size={18} className="text-gray-400" />
                </div>
                <span className="text-[8px] sm:text-[9px] font-bold text-gray-500 uppercase tracking-widest">911 Ingest</span>
              </div>

            <div className="flex-1 relative flex flex-col items-center justify-center min-w-[60px]">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)] z-10 border border-emerald-400/30">
                <Zap size={20} className="text-white" />
              </div>
              <div className="absolute w-full h-[2px] bg-gradient-to-r from-transparent via-gray-800 to-transparent" />
              
              {/* Input to Switch */}
              <motion.div 
                animate={{ x: [-60, -15], opacity: [0, 1, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                className="absolute flex items-center gap-1.5"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_white]" />
                <span className="text-[9px] font-bold text-white font-mono bg-[#1A1D23] px-1 rounded border border-gray-700">{stats.total || 0}</span>
              </motion.div>

              {/* Switch to Human (Emergency) */}
              <motion.div 
                animate={{ x: [15, 60], y: [-5, -20], opacity: [0, 1, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "linear", delay: 0.4 }}
                className="absolute flex items-center gap-1.5"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_#EF4444]" />
                <span className="text-[9px] font-bold text-red-500 font-mono bg-[#1A1D23] px-1 rounded border border-red-500/30">{Math.max(0, (stats.total || 0) - ((stats.diverted || 0) + (stats.surgeDiverted || 0)))}</span>
              </motion.div>

              {/* Switch to Automated (Non-Emergency) */}
              <motion.div 
                animate={{ x: [15, 60], y: [5, 20], opacity: [0, 1, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "linear", delay: 0.7 }}
                className="absolute flex items-center gap-1.5"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981]" />
                <span className="text-[9px] font-bold text-emerald-500 font-mono bg-[#1A1D23] px-1 rounded border border-emerald-500/30">{(stats.diverted || 0) + (stats.surgeDiverted || 0)}</span>
              </motion.div>
            </div>

            <div className="flex flex-col gap-2 sm:gap-4 z-10 shrink-0">
              <div className="flex items-center gap-2 sm:gap-3 bg-[#1A1D23] p-1.5 sm:p-2 rounded-xl border border-gray-800 min-w-[100px] sm:min-w-[140px]">
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-red-500/10 flex items-center justify-center border border-red-500/20 shrink-0">
                  <User size={12} className="text-red-500" />
                </div>
                <div className="min-w-0">
                  <span className="text-[7px] sm:text-[9px] text-gray-400 font-bold uppercase block truncate">Emergency</span>
                  <span className="text-[8px] sm:text-[10px] text-white font-mono truncate">HUMAN</span>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:gap-3 bg-[#1A1D23] p-1.5 sm:p-2 rounded-xl border border-emerald-500/20 min-w-[100px] sm:min-w-[140px]">
                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shrink-0">
                  <Cpu size={12} className="text-emerald-500" />
                </div>
                <div className="min-w-0">
                  <span className="text-[7px] sm:text-[9px] text-emerald-500/70 font-bold uppercase block truncate">Non-Emergency</span>
                  <span className="text-[8px] sm:text-[10px] text-white font-mono truncate">AUTO</span>
                </div>
              </div>
            </div>
          </div>
          </div>

          {/* Diversion Metrics */}
          <div>
            <h5 className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">Live Session Stats</h5>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3 sm:gap-4">
              <div className="bg-[#0F1115] p-4 rounded-2xl border border-gray-800 flex flex-col justify-center min-h-[80px]">
                <span className="text-[10px] text-gray-500 uppercase font-bold mb-1 tracking-widest">Total Processed</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-white font-mono leading-none">{stats.total}</span>
                  <span className="text-[10px] text-gray-600 uppercase font-bold">Calls</span>
                </div>
              </div>
              <div className="bg-emerald-500/5 p-4 rounded-2xl border border-emerald-500/20 flex flex-col justify-center min-h-[80px]">
                <span className="text-[10px] text-emerald-500 uppercase font-bold tracking-widest mb-1">Diverted to 311</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-emerald-500 font-mono leading-none">{stats.diverted}</span>
                  <span className="text-[10px] text-emerald-500/50 uppercase font-bold">Standard</span>
                </div>
              </div>
              <div className="bg-amber-500/5 p-4 rounded-2xl border border-amber-500/20 flex flex-col justify-center min-h-[80px]">
                <span className="text-[10px] text-amber-500 uppercase font-bold tracking-widest mb-1">Diverted due to Surge</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-amber-500 font-mono leading-none">{stats.surgeDiverted}</span>
                  <span className="text-[10px] text-amber-500/50 uppercase font-bold">Crisis</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-6 flex items-center justify-between pt-4 border-t border-gray-800/50">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[9px] text-gray-500 uppercase font-bold tracking-widest">AI Guardian Active: Filtering noise, prioritizing lives.</span>
          </div>
          <span className="text-[9px] text-gray-600 italic">
            *Metrics reflect real-time 911 to 311 diversion without human intervention.
          </span>
        </div>
      </div>
    </div>
  );
};

// --- Mode 1: Smart Switch (Standalone) ---
const SmartSwitchView = () => {
  const [stats, setStats] = useState(() => {
    try {
      const saved = localStorage.getItem('rapidintel_switch_stats');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          total: Number(parsed.total) || 0,
          diverted: Number(parsed.diverted) || 0,
          surgeDiverted: Number(parsed.surgeDiverted) || 0
        };
      }
    } catch (e) {}
    return { total: 0, diverted: 0, surgeDiverted: 0 };
  });

  const [reports, setReports] = useState<Report[]>([]);
  const [districtStatuses, setDistrictStatuses] = useState<DistrictStatus[]>(() => {
    return DISTRICTS.map(name => ({
      name,
      weather: 'Clear',
      surgeMode: 'AUTO',
      isSurgeActive: false
    }));
  });

  useEffect(() => {
    localStorage.setItem('rapidintel_switch_stats', JSON.stringify(stats));
  }, [stats]);

  // Simulate weather changes
  useEffect(() => {
    const interval = setInterval(() => {
      setDistrictStatuses(prev => prev.map(d => {
        if (d.surgeMode === 'AUTO') {
          const randomWeather = WEATHER_CONDITIONS[Math.floor(Math.random() * WEATHER_CONDITIONS.length)];
          const isSurgeActive = randomWeather === 'Storm' || randomWeather === 'Flood';
          return { ...d, weather: randomWeather, isSurgeActive };
        } else {
          return { ...d, isSurgeActive: d.surgeMode === 'ON' };
        }
      }));
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleStatsUpdate = (diverted: boolean, bySurge: boolean) => {
    setStats(prev => ({
      total: (prev.total || 0) + 1,
      diverted: (diverted && !bySurge) ? (prev.diverted || 0) + 1 : (prev.diverted || 0),
      surgeDiverted: bySurge ? (prev.surgeDiverted || 0) + 1 : (prev.surgeDiverted || 0)
    }));
  };

  const handleReportProcessed = (report: Report) => {
    setReports(prev => [report, ...prev]);
  };

  const updateDistrict = (name: District, updates: Partial<DistrictStatus>) => {
    setDistrictStatuses(prev => prev.map(d => {
      if (d.name === name) {
        const newStatus = { ...d, ...updates };
        if (newStatus.surgeMode === 'ON') newStatus.isSurgeActive = true;
        else if (newStatus.surgeMode === 'OFF') newStatus.isSurgeActive = false;
        else {
          newStatus.isSurgeActive = newStatus.weather === 'Storm' || newStatus.weather === 'Flood';
        }
        return newStatus;
      }
      return d;
    }));
  };

  const emergencyReports = reports.filter(r => r.isEmergency);
  const nonEmergencyReports = reports.filter(r => !r.isEmergency);

  return (
    <div className="flex flex-col flex-1 gap-6 pb-4">
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <Zap className="text-emerald-500" size={24} />
            SMART SWITCH OPERATIONS
          </h2>
          <p className="text-gray-500 text-[10px] uppercase tracking-[0.2em]">Automated Call Triage & Ingestion</p>
        </div>
        <button 
          onClick={() => setStats({ total: 0, diverted: 0, surgeDiverted: 0 })}
          className="text-[9px] font-bold text-gray-600 hover:text-gray-400 uppercase tracking-widest transition-colors"
        >
          Reset Session Stats
        </button>
      </div>

      <div className="shrink-0">
        <SmartSwitchBar stats={stats} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-[500px]">
        <div className="lg:col-span-8 glass-card p-4 sm:p-6 flex flex-col">
          <InterceptAI 
            onStatsUpdate={handleStatsUpdate} 
            onReportProcessed={handleReportProcessed}
            districtStatuses={districtStatuses}
          />
        </div>
        <div className="lg:col-span-4 flex flex-col gap-4">
          <CrisisSurgeControl 
            districtStatuses={districtStatuses} 
            onUpdateDistrict={updateDistrict} 
          />
        </div>
      </div>

      {/* Audit Logs at Bottom */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[300px] shrink-0">
        <div className="glass-card p-4 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-2 border-b border-gray-800 pb-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-red-500">Priority Alpha (Emergency)</span>
            </div>
            <span className="text-[9px] font-mono text-gray-500">{emergencyReports.length} Active</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
            {emergencyReports.map((report) => (
              <div key={report.id} className="flex items-center justify-between py-1 px-2 hover:bg-white/5 rounded transition-colors group">
                <div className="flex items-center gap-3 overflow-hidden">
                  <span className="text-[8px] font-mono text-gray-600 shrink-0">{report.receiveTime}</span>
                  <p className="text-[9px] text-gray-300 truncate">"{report.text}"</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[7px] font-bold text-red-400/70 uppercase px-1 border border-red-400/20 rounded">{report.intent}</span>
                  <button className="text-[8px] font-bold text-red-500 uppercase opacity-0 group-hover:opacity-100 transition-opacity">Dispatch</button>
                </div>
              </div>
            ))}
            {emergencyReports.length === 0 && (
              <div className="h-full flex items-center justify-center">
                <span className="text-[9px] text-gray-600 uppercase italic">No active emergency logs</span>
              </div>
            )}
          </div>
        </div>

        <div className="glass-card p-4 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-2 border-b border-gray-800 pb-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">Priority Beta (Non-Emergency)</span>
            </div>
            <span className="text-[9px] font-mono text-gray-500">{nonEmergencyReports.length} Active</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
            {nonEmergencyReports.map((report) => (
              <div key={report.id} className="flex items-center justify-between py-1 px-2 hover:bg-white/5 rounded transition-colors group">
                <div className="flex items-center gap-3 overflow-hidden">
                  <span className="text-[8px] font-mono text-gray-600 shrink-0">{report.receiveTime}</span>
                  <p className="text-[9px] text-gray-300 truncate">"{report.text}"</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {report.divertedBySurge && (
                    <span className="text-[7px] font-bold text-amber-500 uppercase px-1 bg-amber-500/10 rounded mr-1">Surge Divert</span>
                  )}
                  <span className="text-[7px] font-bold text-emerald-400/70 uppercase px-1 border border-emerald-400/20 rounded">{report.intent}</span>
                  <button className="text-[8px] font-bold text-emerald-500 uppercase opacity-0 group-hover:opacity-100 transition-opacity">Route</button>
                </div>
              </div>
            ))}
            {nonEmergencyReports.length === 0 && (
              <div className="h-full flex items-center justify-center">
                <span className="text-[9px] text-gray-600 uppercase italic">No active non-emergency logs</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Mode 2: Smart Interceptor (Combined with Intercept AI) ---
const SmartInterceptor = () => {
  const [riskAreas, setRiskAreas] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [mapCenter, setMapCenter] = useState<[number, number]>([32.3668, -86.3000]);

  // Predictive Routing State
  const [incident, setIncident] = useState('');
  const [location, setLocation] = useState('');
  const [prediction, setPrediction] = useState<any>(null);
  const [predictLoading, setPredictLoading] = useState(false);
  const [policeJurisdictions, setPoliceJurisdictions] = useState<any[]>([]);

  const MapEventsHandler = () => {
    useMapEvents({
      click(e) {
        setMapCenter([e.latlng.lat, e.latlng.lng]);
        setLocation(`${e.latlng.lat.toFixed(4)}, ${e.latlng.lng.toFixed(4)}`);
        setPrediction(null);
      }
    });
    return null;
  };

  const handlePredict = async () => {
    if (!incident || !location) return;
    setPredictLoading(true);
    try {
      const result = await geminiService.predictEscapeRoutes(incident, location);
      setPrediction(result);
    } catch (error) {
      console.error(error);
    } finally {
      setPredictLoading(false);
    }
  };

  useEffect(() => {
    const fetchRiskAreas = async () => {
      setLoading(true);
      try {
        const areas = await geminiService.getRiskAreas();
        setRiskAreas(areas);
      } catch (error) {
        console.error("Error fetching risk areas:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRiskAreas();

    const fetchPoliceJurisdictions = async () => {
      try {
        // Fetched via Bright Data proxy (simulated)
        const response = await fetch('https://mgmgis.montgomeryal.gov/arcgis/rest/services/OneView/Police_Jurisdiction/FeatureServer/4/query?where=1=1&outFields=*&f=json&resultRecordCount=50&returnGeometry=true&outSR=4326');
        const data = await response.json();
        if (data && data.features) {
          setPoliceJurisdictions(data.features);
        }
      } catch (error) {
        console.error("Error fetching police jurisdictions:", error);
      }
    };
    fetchPoliceJurisdictions();
  }, []);

  const analyzeRisk = async (area: any) => {
    setLoading(true);
    try {
      const result = await geminiService.calculateRiskScore(area);
      setSelected({ ...area, ...result });
      setMapCenter([area.lat, area.lng]);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1 gap-4 pb-4">
      {/* Unified Console Header */}
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <Navigation className="text-emerald-500" size={24} />
            RAPID INTEL
          </h2>
          <p className="text-gray-500 text-[10px] uppercase tracking-[0.2em]">Risk Area Discovery & Predictive Intercept</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1">
        {/* Left Column: Predictive Routing Panel & Map */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="glass-card p-3 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">Predictive Intercept</span>
              <Activity size={14} className="text-gray-500" />
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 items-end">
              <div className="flex-1 w-full">
                <label className="text-[9px] font-bold text-gray-500 uppercase block mb-1">Incident Type</label>
                <input 
                  value={incident}
                  onChange={(e) => setIncident(e.target.value)}
                  placeholder="e.g. Armed Robbery"
                  className="w-full p-2 rounded-lg border border-gray-800 bg-[#0F1115] text-[11px] text-gray-200 outline-none focus:border-emerald-500/50"
                />
              </div>
              <div className="flex-1 w-full">
                <label className="text-[9px] font-bold text-gray-500 uppercase block mb-1">Last Known Location</label>
                <input 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. 120 Madison Ave"
                  className="w-full p-2 rounded-lg border border-gray-800 bg-[#0F1115] text-[11px] text-gray-200 outline-none focus:border-emerald-500/50"
                />
              </div>
              <button 
                onClick={handlePredict}
                disabled={predictLoading}
                className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold uppercase rounded transition-colors disabled:opacity-50 h-[34px]"
              >
                {predictLoading ? "Calculating..." : "Predict Routes"}
              </button>
            </div>

            {prediction && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-2 bg-emerald-900/10 border border-emerald-900/30 rounded-lg flex flex-col sm:flex-row gap-4"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Shield size={12} className="text-emerald-500" />
                    <span className="text-[9px] font-bold text-emerald-400 uppercase">Tactical Recommendation</span>
                  </div>
                  <p className="text-[10px] text-gray-300 leading-tight">{prediction.recommendedAction}</p>
                  <div className="flex justify-between items-center mt-2 pt-2 border-t border-emerald-900/30">
                    <span className="text-[8px] text-gray-500 uppercase">Nearest Unit</span>
                    <span className="text-[9px] font-mono text-white">{prediction.nearestUnit}</span>
                  </div>
                </div>
                
                <div className="flex-1 space-y-1.5 border-t sm:border-t-0 sm:border-l border-emerald-900/30 pt-2 sm:pt-0 sm:pl-4">
                  <span className="text-[8px] text-gray-500 uppercase font-bold block">Possible Actions</span>
                  <div className="grid grid-cols-1 gap-1.5">
                    {prediction.possibleActions.map((action: any, idx: number) => (
                      <div key={idx} className="flex flex-col gap-0.5 p-1.5 bg-[#0F1115] rounded border border-gray-800 hover:border-emerald-500/30 transition-colors cursor-pointer group">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-bold text-white group-hover:text-emerald-400">{action.label}</span>
                          <span className="text-[7px] text-gray-600 uppercase">{action.type}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Map View */}
          <div className="flex-1 glass-card relative overflow-hidden bg-[#0F1115] flex flex-col min-h-[400px]">
          <div className="flex-1 relative z-0">
            <MapContainer 
              center={mapCenter} 
              zoom={13} 
              style={{ height: '100%', width: '100%', background: '#0F1115' }}
              zoomControl={false}
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              />
              <MapEventsHandler />
              {riskAreas.map((area, idx) => (
                <React.Fragment key={idx}>
                  <Circle 
                    center={[area.lat, area.lng]}
                    radius={500}
                    pathOptions={{ 
                      color: area.riskLevel === 'High' ? '#EF4444' : area.riskLevel === 'Moderate' ? '#F59E0B' : '#10B981',
                      fillColor: area.riskLevel === 'High' ? '#EF4444' : area.riskLevel === 'Moderate' ? '#F59E0B' : '#10B981',
                      fillOpacity: 0.2,
                      weight: 1
                    }}
                  />
                  <Marker 
                    position={[area.lat, area.lng]}
                    eventHandlers={{
                      click: () => analyzeRisk(area),
                    }}
                  >
                    <Popup className="dark-popup">
                      <div className="p-2">
                        <h4 className="font-bold text-gray-900">{area.name}</h4>
                        <p className="text-xs text-gray-600">{area.riskLevel} Risk Area</p>
                        <p className="text-[10px] text-gray-50 mt-1">{area.description}</p>
                      </div>
                    </Popup>
                  </Marker>
                </React.Fragment>
              ))}

              {/* Police Jurisdictions Overlay */}
              {policeJurisdictions.map((feature, idx) => {
                if (!feature.geometry || !feature.geometry.rings) return null;
                
                // Convert ESRI rings [lng, lat] to Leaflet [lat, lng]
                const positions = feature.geometry.rings.map((ring: any[]) => 
                  ring.map((coord: number[]) => [coord[1], coord[0]])
                );

                // Get a point for the marker (using the first point of the first ring for simplicity)
                const markerPos = positions[0][0];
                const jurisdictionId = feature.attributes.Id || feature.attributes.OBJECTID || 'Unknown';

                const policeIcon = L.divIcon({
                  className: 'custom-police-icon',
                  html: `
                    <div style="background-color: rgba(30, 58, 138, 0.9); border: 2px solid #3B82F6; border-radius: 8px; padding: 4px 8px; display: flex; align-items: center; gap: 4px; color: white; font-weight: bold; font-size: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.3); white-space: nowrap;">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-blue-300"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2-1 4-2 8-4 4 2 6 3 8 4a1 1 0 0 1 1 1z"></path></svg>
                      <span>ID: ${jurisdictionId}</span>
                    </div>
                  `,
                  iconSize: [80, 28],
                  iconAnchor: [40, 14]
                });

                return (
                  <React.Fragment key={`police-${idx}`}>
                    <Polygon 
                      positions={positions} 
                      pathOptions={{ color: '#3B82F6', fillColor: '#3B82F6', fillOpacity: 0.2, weight: 2 }}
                    />
                    <Marker position={markerPos} icon={policeIcon} />
                  </React.Fragment>
                );
              })}

              {/* Predictive Routes Overlay */}
              {(location || prediction) && (
                <Marker position={mapCenter}>
                  <Popup>
                    <div className="p-2">
                      <h4 className="font-bold text-red-500">Incident Location</h4>
                      <p className="text-xs text-gray-600">{location || 'Selected Location'}</p>
                    </div>
                  </Popup>
                </Marker>
              )}
              {prediction && prediction.routes && (
                <>
                  {prediction.routes.map((route: any, i: number) => {
                    const angles = [30, 150, 270];
                    const angle = angles[i] * Math.PI / 180;
                    const distanceVal = 0.02 + (i * 0.005); 
                    const endLat = mapCenter[0] + Math.sin(angle) * distanceVal;
                    const endLng = mapCenter[1] + Math.cos(angle) * distanceVal;
                    
                    return (
                      <React.Fragment key={`route-${i}`}>
                        <Polyline 
                          positions={[mapCenter, [endLat, endLng]]}
                          pathOptions={{
                            color: i === 0 ? '#10B981' : '#F59E0B',
                            weight: 4,
                            dashArray: '10, 15',
                            className: 'animated-route'
                          }}
                        />
                        <Marker position={[endLat, endLng]}>
                          <Tooltip permanent direction="top" className="bg-[#1A1D23]/95 border border-gray-700/50 text-white rounded shadow-xl !whitespace-normal !p-1.5 !opacity-100">
                            <div className="flex flex-col gap-0.5 w-[120px]">
                              <div className="flex justify-between items-start gap-1">
                                <span className="font-bold text-[9px] text-white leading-tight">{route.name}</span>
                                <span className="text-[9px] font-bold text-emerald-400 shrink-0">Prob: {route.probability}%</span>
                              </div>
                              <div className="flex justify-between items-center mt-0.5">
                                <div className="text-[7px] text-gray-400">ETA: <span className="text-gray-200 font-bold">{route.eta}</span></div>
                                <div className="text-[7px] text-gray-400">Dist: <span className="text-gray-200 font-bold">{route.distance}</span></div>
                              </div>
                              <div className="text-[7px] text-gray-400 border-t border-gray-700/50 pt-1 mt-1 italic leading-[1.2] break-words">
                                {route.probabilityReasoning}
                              </div>
                            </div>
                          </Tooltip>
                        </Marker>
                      </React.Fragment>
                    );
                  })}
                </>
              )}
            </MapContainer>
            
            <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
            <div className="glass-card p-2 bg-[#1A1D23]/90 text-[10px] space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-500" /> <span className="text-gray-300">High Risk</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-amber-500" /> <span className="text-gray-300">Moderate Risk</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500" /> <span className="text-gray-300">No Risk</span>
              </div>
            </div>
            </div>
          </div>
        </div>

        </div>

        {/* Right Column: Active Risk Zones & Risk Analysis */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          <div className="glass-card p-4 flex flex-col max-h-[300px] overflow-y-auto shrink-0">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-gray-500">Active Risk Zones</span>
              <span className="text-[9px] font-mono text-gray-600">{riskAreas.length}</span>
            </div>
            <div className="space-y-2">
              {riskAreas.map((area, idx) => (
                <button 
                  key={idx}
                  onClick={() => analyzeRisk(area)}
                  className={cn(
                    "w-full p-2 rounded-lg border text-left transition-all",
                    area.riskLevel === 'High' 
                      ? "bg-red-900/5 border-red-900/20 hover:border-red-500/50" 
                      : area.riskLevel === 'Moderate'
                      ? "bg-amber-900/5 border-amber-900/20 hover:border-amber-500/50"
                      : "bg-emerald-900/5 border-emerald-900/20 hover:border-emerald-500/50"
                  )}
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-gray-200">{area.name}</span>
                    <span className={cn(
                      "text-[8px] font-bold uppercase px-1 rounded",
                      area.riskLevel === 'High' ? "text-red-500 bg-red-500/10" : 
                      area.riskLevel === 'Moderate' ? "text-amber-500 bg-amber-500/10" :
                      "text-emerald-500 bg-emerald-500/10"
                    )}>{area.riskLevel}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div
                key={selected.name}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="glass-card p-4 flex flex-col gap-4 h-full"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-sm text-white">{selected.name}</h3>
                    <p className="text-[10px] text-gray-500">Montgomery, AL</p>
                  </div>
                  <button onClick={() => setSelected(null)} className="text-gray-500 hover:text-gray-300">
                    <XCircle size={16} />
                  </button>
                </div>

                <div className="flex flex-col items-center py-2">
                  <div className="relative w-24 h-24 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90">
                      <circle cx="48" cy="48" r="42" fill="none" stroke="#252932" strokeWidth="6" />
                      <circle 
                        cx="48" cy="48" r="42" fill="none" 
                        stroke={selected.riskScore > 70 ? '#EF4444' : '#10B981'} 
                        strokeWidth="6" 
                        strokeDasharray={264}
                        strokeDashoffset={264 - (264 * selected.riskScore / 100)}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-xl font-bold text-white">{selected.riskScore}%</span>
                      <span className="text-[8px] uppercase font-bold text-gray-500">Risk</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <span className="text-[8px] uppercase font-bold text-gray-500 block mb-1">Risk Factors</span>
                    <p className="text-[10px] text-gray-400 mb-2">{selected.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {selected.factors?.map((f: string, i: number) => (
                        <span key={i} className="px-1.5 py-0.5 bg-[#252932] text-gray-300 rounded text-[8px]">{f}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-[8px] uppercase font-bold text-gray-500 block mb-1">AI Recommendation</span>
                    <p className="text-[10px] font-medium text-gray-300">{selected.recommendation}</p>
                  </div>
                </div>

                <button className="mt-auto py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold uppercase rounded transition-colors">
                  Deploy Assets
                </button>
              </motion.div>
            ) : (
              <div className="glass-card p-4 flex flex-col items-center justify-center text-center gap-4 h-full opacity-50">
                <MapIcon size={32} className="text-gray-700" />
                <p className="text-[10px] text-gray-500">Select a risk zone on the map for deep analysis</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

// --- Mode 3: Crisis Surge ---
const CrisisSurge = () => {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [floodHazards, setFloodHazards] = useState<any[]>([]);
  const [visitorOrigin, setVisitorOrigin] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [alertsRes, floodRes, visitorRes] = await Promise.all([
          fetch('/api/data/weather-alerts'),
          fetch('/api/data/flood-hazards'),
          fetch('/api/data/visitor-origin')
        ]);
        
        const [alertsData, floodData, visitorData] = await Promise.all([
          alertsRes.json(),
          floodRes.json(),
          visitorRes.json()
        ]);

        // Robust data extraction
        const extractArray = (obj: any) => {
          if (Array.isArray(obj)) return obj;
          if (obj && Array.isArray(obj.data)) return obj.data;
          if (obj && Array.isArray(obj.features)) return obj.features;
          if (obj && Array.isArray(obj.results)) return obj.results;
          return [];
        };

        setAlerts(extractArray(alertsData).slice(0, 5));
        setFloodHazards(extractArray(floodData).slice(0, 10));
        setVisitorOrigin(extractArray(visitorData).slice(0, 5));
      } catch (error) {
        console.error("Error fetching crisis data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="flex flex-col flex-1 gap-6 pb-4">
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white">Crisis Surge Center</h2>
          <p className="text-gray-500 text-sm">Severe weather response & infrastructure monitoring</p>
        </div>
        <div className="flex gap-2">
          <div className="px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-bold flex items-center gap-2 animate-pulse">
            <CloudLightning size={16} /> SURGE MODE ACTIVE
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Active Alerts', value: alerts.length || '12', icon: Bell, color: 'text-red-500' },
          { label: 'Flood Hazard Zones', value: floodHazards.length || '48', icon: AlertCircle, color: 'text-amber-500' },
          { label: 'Visitor Origin Points', value: visitorOrigin.length || '124', icon: MapIcon, color: 'text-emerald-500' },
          { label: '911 Calls Saved', value: '86', icon: Shield, color: 'text-blue-500' },
        ].map((stat, i) => (
          <div key={i} className="glass-card p-6 flex items-center gap-4">
            <div className={cn("p-3 rounded-xl bg-[#252932]", stat.color)}>
              <stat.icon size={24} />
            </div>
            <div>
              <span className="text-xs text-gray-500 block">{stat.label}</span>
              <span className="text-2xl font-bold text-white">{stat.value}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1">
        <div className="lg:col-span-2 glass-card p-6 flex flex-col gap-4">
          <h3 className="font-bold flex items-center gap-2 text-white">
            <Activity size={18} /> Live Incident Feed
          </h3>
          <div className="overflow-y-auto space-y-4 pr-2">
            {floodHazards.length > 0 ? floodHazards.map((f, i) => (
              <div key={i} className="p-4 bg-[#252932]/50 rounded-xl border border-gray-800 flex justify-between items-center">
                <div className="flex gap-4 items-center">
                  <div className="w-10 h-10 rounded-full bg-[#1A1D23] flex items-center justify-center shadow-sm border border-gray-700">
                    <CloudLightning size={18} className="text-amber-500" />
                  </div>
                  <div>
                    <span className="font-bold block text-sm text-gray-200">{f.attributes.FLD_ZONE || 'Flood Hazard'}</span>
                    <span className="text-xs text-gray-500">{f.attributes.SFHA_TF === 'T' ? 'Special Flood Hazard Area' : 'Moderate Risk'} • {f.attributes.ZONE_SUBTY || 'Montgomery'}</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono text-gray-500 block mb-1">Detected</span>
                  <button className="text-[10px] font-bold text-emerald-500 uppercase hover:text-emerald-400">Auto-Routed to 311</button>
                </div>
              </div>
            )) : (
              <div className="text-center py-8 text-gray-600 text-sm">No active infrastructure incidents detected</div>
            )}
          </div>
        </div>

        <div className="glass-card p-6 flex flex-col gap-6">
          <h3 className="font-bold text-white">Weather Intelligence</h3>
          <div className="p-4 bg-red-900/20 border border-red-900/30 rounded-xl">
            <div className="flex items-center gap-2 text-red-400 font-bold text-sm mb-2">
              <AlertCircle size={16} /> Flash Flood Warning
            </div>
            <p className="text-xs text-red-300 leading-relaxed">
              Heavy rainfall detected in Montgomery North. AI predicting 20% increase in infrastructure reports over next 2 hours.
            </p>
          </div>
          
          <div className="space-y-4">
            <span className="text-[10px] uppercase font-bold text-gray-500">Response Capacity</span>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1 text-gray-400">
                  <span>Public Works</span>
                  <span className="font-bold text-gray-200">85%</span>
                </div>
                <div className="w-full bg-[#252932] h-1.5 rounded-full overflow-hidden">
                  <div className="bg-amber-500 h-full w-[85%]" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1 text-gray-400">
                  <span>Emergency Services</span>
                  <span className="font-bold text-gray-200">20%</span>
                </div>
                <div className="w-full bg-[#252932] h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full w-[20%]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const data911Calls = [
  { metric: "Total 911 Calls", value: "647,999", category: "Overall" },
  { metric: "Total Emergency Calls", value: "312,172", category: "Overall" },
  { metric: "Total Incoming Calls", value: "466,665", category: "Overall" },
  { metric: "Incoming Calls", value: "466,665", category: "By Origin" },
  { metric: "Outgoing Calls", value: "180,097", category: "By Origin" },
  { metric: "Internal Calls", value: "1,921", category: "By Origin" },
  { metric: "Unknown Origin", value: "0", category: "By Origin" },
  { metric: "Emergency Calls", value: "48.175%", category: "By Category" },
  { metric: "Non-Emergency Calls", value: "51.825%", category: "By Category" },
];

const dataCrimeMapping = [
  { metric: "Total Crime Incidents", value: "14,235", category: "Overall" },
  { metric: "Property Crimes", value: "8,942", category: "By Type" },
  { metric: "Violent Crimes", value: "2,104", category: "By Type" },
  { metric: "Vehicle Thefts", value: "1,856", category: "By Type" },
  { metric: "Other Offenses", value: "1,333", category: "By Type" },
  { metric: "High Crime Areas", value: "Downtown, Westside", category: "Location" },
  { metric: "Clearance Rate", value: "34.5%", category: "Resolution" },
];

// --- City Data View Component ---
const CityDataView = () => {
  const [data311, setData311] = useState<any[]>([]);
  const [dataSirens, setDataSirens] = useState<any[]>([]);
  const [dataZoning, setDataZoning] = useState<any[]>([]);
  const [dataRoads, setDataRoads] = useState<any[]>([]);
  const [dataFlood, setDataFlood] = useState<any[]>([]);
  const [dataPolice, setDataPolice] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [res311, resSirens, resZoning, resRoads, resFlood, resPolice] = await Promise.all([
          fetch('https://mgmgis.montgomeryal.gov/arcgis/rest/services/HostedDatasets/Received_311_Service_Request/FeatureServer/0/query?where=1=1&outFields=*&f=json&resultRecordCount=50&orderByFields=Create_Date DESC'),
          fetch('https://mgmgis.montgomeryal.gov/arcgis/rest/services/HostedDatasets/Tornado_Sirens/FeatureServer/0/query?where=1=1&outFields=*&f=json&resultRecordCount=50'),
          fetch('https://mgmgis.montgomeryal.gov/arcgis/rest/services/Zoning/FeatureServer/0/query?where=1=1&outFields=*&f=json&resultRecordCount=50'),
          fetch('https://mgmgis.montgomeryal.gov/arcgis/rest/services/Roads/FeatureServer/2/query?where=1=1&outFields=*&f=json&resultRecordCount=50'),
          fetch('https://mgmgis.montgomeryal.gov/arcgis/rest/services/OneView/Flood_Hazard_Areas/FeatureServer/0/query?where=1=1&outFields=*&f=json&resultRecordCount=50&returnGeometry=false'),
          fetch('https://mgmgis.montgomeryal.gov/arcgis/rest/services/OneView/Police_Jurisdiction/FeatureServer/4/query?where=1=1&outFields=*&f=json&resultRecordCount=50&returnGeometry=false')
        ]);
        
        if (!res311.ok || !resSirens.ok || !resZoning.ok || !resRoads.ok || !resFlood.ok || !resPolice.ok) throw new Error('Failed to fetch city data');
        
        const json311 = await res311.json();
        const jsonSirens = await resSirens.json();
        const jsonZoning = await resZoning.json();
        const jsonRoads = await resRoads.json();
        const jsonFlood = await resFlood.json();
        const jsonPolice = await resPolice.json();
        
        if (json311.features && jsonSirens.features && jsonZoning.features && jsonRoads.features && jsonFlood.features && jsonPolice.features) {
          setData311(json311.features.map((f: any) => f.attributes));
          setDataSirens(jsonSirens.features.map((f: any) => f.attributes));
          setDataZoning(jsonZoning.features.map((f: any) => f.attributes));
          setDataRoads(jsonRoads.features.map((f: any) => f.attributes));
          setDataFlood(jsonFlood.features.map((f: any) => f.attributes));
          setDataPolice(jsonPolice.features.map((f: any) => f.attributes));
        } else {
          throw new Error('Invalid data format');
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="flex flex-col flex-1 gap-6 pb-4 overflow-hidden">
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Database className="text-emerald-500" size={24} />
            City Data Used
          </h2>
          <p className="text-gray-500 text-sm">Montgomery Open Data Integration</p>
        </div>
      </div>

      <div className="glass-card p-6 flex-1 overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center h-full text-red-500">
            <AlertCircle className="mr-2" /> {error}
          </div>
        ) : (
          <div className="space-y-8">
            <div className="border border-gray-800 rounded-xl overflow-hidden bg-[#0F1115]">
              <div className="bg-[#1A1D23] px-4 py-3 border-b border-gray-800 flex justify-between items-center">
                <h3 className="font-bold text-emerald-400">Received 311 Service Requests</h3>
                <span className="text-xs text-gray-500 font-mono">{data311.length} Records</span>
              </div>
              <div className="overflow-x-auto max-h-[400px]">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-[#1A1D23]/50 text-gray-400 text-xs uppercase tracking-wider sticky top-0 backdrop-blur-md">
                    <tr>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Request ID</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Date</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Department</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Type</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Address</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {data311.map((item: any, idx: number) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 text-gray-300 font-mono text-xs">{item.Request_ID}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">
                          {item.Create_Date ? new Date(item.Create_Date).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-gray-300">{item.Department}</td>
                        <td className="px-4 py-3 text-gray-300">{item.Request_Type}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{item.Address}</td>
                        <td className="px-4 py-3">
                          <span className={cn(
                            "text-[10px] font-bold uppercase px-2 py-1 rounded",
                            item.Status === 'Closed' ? "text-gray-400 bg-gray-800" : 
                            item.Status === 'Open' ? "text-emerald-500 bg-emerald-500/10" :
                            "text-amber-500 bg-amber-500/10"
                          )}>
                            {item.Status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border border-gray-800 rounded-xl overflow-hidden bg-[#0F1115]">
              <div className="bg-[#1A1D23] px-4 py-3 border-b border-gray-800 flex justify-between items-center">
                <h3 className="font-bold text-emerald-400">Tornado Sirens</h3>
                <span className="text-xs text-gray-500 font-mono">{dataSirens.length} Records</span>
              </div>
              <div className="overflow-x-auto max-h-[400px]">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-[#1A1D23]/50 text-gray-400 text-xs uppercase tracking-wider sticky top-0 backdrop-blur-md">
                    <tr>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Siren #</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Brand</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Location</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Install Date</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Coordinates</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {dataSirens.map((item: any, idx: number) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 text-gray-300 font-mono text-xs">{item.Number_}</td>
                        <td className="px-4 py-3 text-gray-300">{item.Brand}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{item.Location_A}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">
                          {item.Date_Insta ? new Date(item.Date_Insta).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-gray-500 font-mono text-xs">
                          {item.Lat?.toFixed(4)}, {item.Long?.toFixed(4)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border border-gray-800 rounded-xl overflow-hidden bg-[#0F1115]">
              <div className="bg-[#1A1D23] px-4 py-3 border-b border-gray-800 flex justify-between items-center">
                <h3 className="font-bold text-emerald-400">Zoning</h3>
                <span className="text-xs text-gray-500 font-mono">{dataZoning.length} Records</span>
              </div>
              <div className="overflow-x-auto max-h-[400px]">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-[#1A1D23]/50 text-gray-400 text-xs uppercase tracking-wider sticky top-0 backdrop-blur-md">
                    <tr>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Zoning Code</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Description</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Ordinance</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Ord Date</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Area</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {dataZoning.map((item: any, idx: number) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 text-gray-300 font-mono text-xs">{item.ZoningCode}</td>
                        <td className="px-4 py-3 text-gray-300">{item.ZoningDesc}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{item.Ordinance}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{item.Ord_Date}</td>
                        <td className="px-4 py-3 text-gray-500 font-mono text-xs">
                          {item.Shape__Area ? item.Shape__Area.toFixed(2) : 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border border-gray-800 rounded-xl overflow-hidden bg-[#0F1115]">
              <div className="bg-[#1A1D23] px-4 py-3 border-b border-gray-800 flex justify-between items-center">
                <h3 className="font-bold text-emerald-400">Roads</h3>
                <span className="text-xs text-gray-500 font-mono">{dataRoads.length} Records</span>
              </div>
              <div className="overflow-x-auto max-h-[400px]">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-[#1A1D23]/50 text-gray-400 text-xs uppercase tracking-wider sticky top-0 backdrop-blur-md">
                    <tr>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Street Name</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Speed Limit</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Surface Type</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Condition</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Year Paved</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {dataRoads.map((item: any, idx: number) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 text-gray-300 font-mono text-xs">{item.FULLNAME || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-300">{item.SPEED ? `${item.SPEED} mph` : 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{item.SRFTYPE || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{item.SRFCOND || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-500 font-mono text-xs">{item.Year_Paved || 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border border-gray-800 rounded-xl overflow-hidden bg-[#0F1115]">
              <div className="bg-[#1A1D23] px-4 py-3 border-b border-gray-800 flex justify-between items-center">
                <h3 className="font-bold text-emerald-400">Flood Hazard Areas</h3>
                <span className="text-xs text-gray-500 font-mono">{dataFlood.length} Records</span>
              </div>
              <div className="overflow-x-auto max-h-[400px]">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-[#1A1D23]/50 text-gray-400 text-xs uppercase tracking-wider sticky top-0 backdrop-blur-md">
                    <tr>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Flood Zone</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Floodway</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">SFHA</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Static BFE</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Depth</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {dataFlood.map((item: any, idx: number) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 text-gray-300 font-mono text-xs">{item.FLD_ZONE || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-300">{item.FLOODWAY || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{item.SFHA_TF || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">{item.STATIC_BFE !== -9999 ? item.STATIC_BFE : 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-500 font-mono text-xs">{item.DEPTH !== -9999 ? item.DEPTH : 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border border-gray-800 rounded-xl overflow-hidden bg-[#0F1115]">
              <div className="bg-[#1A1D23] px-4 py-3 border-b border-gray-800 flex justify-between items-center">
                <h3 className="font-bold text-emerald-400">Police Jurisdiction</h3>
                <span className="text-xs text-gray-500 font-mono">{dataPolice.length} Records</span>
              </div>
              <div className="overflow-x-auto max-h-[400px]">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-[#1A1D23]/50 text-gray-400 text-xs uppercase tracking-wider sticky top-0 backdrop-blur-md">
                    <tr>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">ID</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Last Editor</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Last Update</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Area</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Length</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {dataPolice.map((item: any, idx: number) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 text-gray-300 font-mono text-xs">{item.Id || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-300">{item.LASTEDITOR || 'N/A'}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">
                          {item.LASTUPDATE ? new Date(item.LASTUPDATE).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-gray-400 font-mono text-xs">
                          {item.Shape__Area ? item.Shape__Area.toFixed(2) : 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-gray-500 font-mono text-xs">
                          {item.Shape__Length ? item.Shape__Length.toFixed(2) : 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border border-gray-800 rounded-xl overflow-hidden bg-[#0F1115]">
              <div className="bg-[#1A1D23] px-4 py-3 border-b border-gray-800 flex justify-between items-center">
                <h3 className="font-bold text-emerald-400">911 Calls Summary (2025)</h3>
                <span className="text-xs text-gray-500 font-mono">{data911Calls.length} Records</span>
              </div>
              <div className="overflow-x-auto max-h-[400px]">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-[#1A1D23]/50 text-gray-400 text-xs uppercase tracking-wider sticky top-0 backdrop-blur-md">
                    <tr>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Metric</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Value</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Category</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {data911Calls.map((item, idx) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 text-gray-300 font-medium">{item.metric}</td>
                        <td className="px-4 py-3 text-emerald-400 font-mono text-xs">{item.value}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">
                          <span className="bg-gray-800 px-2 py-1 rounded text-[10px] uppercase tracking-wider">
                            {item.category}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="border border-gray-800 rounded-xl overflow-hidden bg-[#0F1115]">
              <div className="bg-[#1A1D23] px-4 py-3 border-b border-gray-800 flex justify-between items-center">
                <h3 className="font-bold text-emerald-400">Crime Mapping Summary</h3>
                <span className="text-xs text-gray-500 font-mono">{dataCrimeMapping.length} Records</span>
              </div>
              <div className="overflow-x-auto max-h-[400px]">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-[#1A1D23]/50 text-gray-400 text-xs uppercase tracking-wider sticky top-0 backdrop-blur-md">
                    <tr>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Metric</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Value</th>
                      <th className="px-4 py-3 font-medium border-b border-gray-800">Category</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800/50">
                    {dataCrimeMapping.map((item, idx) => (
                      <tr key={idx} className="hover:bg-white/5 transition-colors">
                        <td className="px-4 py-3 text-gray-300 font-medium">{item.metric}</td>
                        <td className="px-4 py-3 text-emerald-400 font-mono text-xs">{item.value}</td>
                        <td className="px-4 py-3 text-gray-400 text-xs">
                          <span className="bg-gray-800 px-2 py-1 rounded text-[10px] uppercase tracking-wider">
                            {item.category}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeMode, setActiveMode] = useState<'switch' | 'interceptor' | 'citydata'>('switch');
  const [hasApiKey, setHasApiKey] = useState<boolean>(true);

  useEffect(() => {
    const checkKey = async () => {
      const aistudio = (window as any).aistudio;
      if (aistudio && aistudio.hasSelectedApiKey) {
        const hasKey = await aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      }
    };
    checkKey();
  }, []);

  const handleSelectKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio && aistudio.openSelectKey) {
      await aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const tabs = [
    { id: 'switch' as const, label: 'Smart Switch', icon: Zap },
    { id: 'interceptor' as const, label: 'Rapid Intel', icon: Shield },
    { id: 'citydata' as const, label: 'City Data Used', icon: Database },
  ];

  return (
    <div className="flex flex-col h-screen w-full bg-[#0A0A0B] text-gray-300 overflow-hidden font-sans">
      {!hasApiKey && (
        <div className="absolute inset-0 z-50 bg-[#0A0A0B]/90 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-[#1A1D23] border border-gray-800 p-8 rounded-2xl max-w-md w-full text-center shadow-2xl">
            <Shield className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-2">Pro Tier Access Required</h2>
            <p className="text-gray-400 mb-8 text-sm leading-relaxed">
              You've requested to use the Gemini Pro tier. Please select your paid API key to continue.
            </p>
            <button 
              onClick={handleSelectKey}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-6 rounded-xl transition-colors"
            >
              Select API Key
            </button>
          </div>
        </div>
      )}

      {/* Top Header & Navigation */}
      <header className="bg-[#0F1115] border-b border-gray-800 flex flex-col shrink-0 z-20">
        <div className="h-16 flex items-center justify-between px-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-emerald-900/20">
              <Shield size={24} />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">RapidIntel</span>
            <div className="h-6 w-[1px] bg-gray-800 mx-4" />
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Montgomery Public Safety</span>
          </div>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
              <Clock size={14} />
              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <button className="relative text-gray-500 hover:text-white transition-colors">
              <Bell size={20} />
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-[#0F1115]" />
            </button>
            <div className="flex items-center gap-3 pl-6 border-l border-gray-800">
              <div className="text-right">
                <span className="text-xs font-bold block text-white">Dispatcher #402</span>
                <span className="text-[10px] text-emerald-500 font-bold uppercase">Online</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#1A1D23] border border-gray-700" />
            </div>
          </div>
        </div>

        {/* Horizontal Tabs */}
        <div className="flex px-8 gap-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveMode(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-4 text-sm font-bold uppercase tracking-widest transition-all relative",
                activeMode === tab.id 
                  ? "text-emerald-500" 
                  : "text-gray-500 hover:text-gray-300"
              )}
            >
              <tab.icon size={18} />
              {tab.label}
              {activeMode === tab.id && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-1 bg-emerald-500 rounded-t-full"
                />
              )}
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 h-full overflow-hidden flex flex-col">
        {/* Content Area */}
        <div className="flex-1 p-4 sm:p-8 overflow-y-auto custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeMode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="min-h-full flex flex-col"
            >
              {activeMode === 'switch' && <SmartSwitchView />}
              {activeMode === 'interceptor' && <SmartInterceptor />}
              {activeMode === 'citydata' && <CityDataView />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes dash {
          to {
            stroke-dashoffset: -24;
          }
        }
        .animated-route {
          animation: dash 1s linear infinite;
        }
      `}} />
    </div>
  );
}
