/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Star, 
  ShieldAlert, 
  Sparkles, 
  RefreshCw, 
  Compass, 
  Clock, 
  Info, 
  Wifi, 
  Signal, 
  Battery, 
  Bell, 
  Cpu, 
  Sliders, 
  Calendar,
  Layers,
  Heart,
  Printer,
  Mail
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import BirthForm from "./components/BirthForm.jsx";
import TransitWheel from "./components/TransitWheel.jsx";
import ReadingDashboard from "./components/ReadingDashboard.jsx";
import DonationModal from "./components/DonationModal";

interface ServiceCalculations {
  birthDateTime: string;
  placeName: string;
  coordinates: { latitude: number; longitude: number };
  natalTropical: any;
  natalDraconic: any;
  currentTransit: any;
  natalAspects: any[];
  transitAspects: any[];
  starseedAlignments: any[];
}

export default function App() {
  const [isCalculating, setIsCalculating] = useState(false);
  const [calculations, setCalculations] = useState<ServiceCalculations | null>(null);
  const [reading, setReading] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState<string>("");
  const [isDonationOpen, setIsDonationOpen] = useState(false);

  // Android Simulator Integration States
  const [viewMode, setViewMode] = useState<"desktop" | "android">("desktop");
  const [androidTab, setAndroidTab] = useState<"descent" | "transit" | "scroll" | "system">("descent");
  const [androidNotification, setAndroidNotification] = useState<{ title: string; body: string } | null>(null);
  const [androidSimulationLogs, setAndroidSimulationLogs] = useState<string[]>([
    "Material You Engine initialized with Starseed Plum spectrum.",
    "Bypassing terrestrial coordinates, linking up telemetry stream...",
  ]);

  useEffect(() => {
    // Elegant real-time J2000.0 epoch live clock in the margin
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(now.toUTCString());
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Set up Global Android Notification dispatcher hooks
  useEffect(() => {
    if (typeof window !== "undefined") {
      (window as any).dispatchAndroidNotification = (title: string, body: string) => {
        setAndroidNotification({ title, body });
        setAndroidSimulationLogs((prev) => [
          `[Alert Dispatch]: ${title} - ${body}`,
          ...prev.slice(0, 15),
        ]);
      };
    }
    return () => {
      if (typeof window !== "undefined") {
        delete (window as any).dispatchAndroidNotification;
      }
    };
  }, []);

  // Notification Auto-Sweep Timer
  useEffect(() => {
    if (androidNotification) {
      const timer = setTimeout(() => {
        setAndroidNotification(null);
      }, 4500);
      return () => clearTimeout(timer);
    }
  }, [androidNotification]);

  const handleCalculate = async (formData: {
    birthDate: string;
    birthTime: string;
    latitude: number;
    longitude: number;
    placeName: string;
  }) => {
    setIsCalculating(true);
    setError(null);
    setCalculations(null);
    setReading(null);

    try {
      // 1. Calculate Astro coordinates & Fixed Star precessions on express backend
      const calcRes = await fetch("/api/astrology/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          birthDate: formData.birthDate,
          birthTime: formData.birthTime,
          latitude: formData.latitude,
          longitude: formData.longitude,
        }),
      });

      if (!calcRes.ok) {
        let errMsg = "Failed to process astronomical algorithms on backend.";
        try {
          const contentType = calcRes.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errData = await calcRes.json();
            errMsg = errData.error || errMsg;
          } else {
            const textResponse = await calcRes.text();
            if (textResponse.trim().startsWith("<!doctype") || textResponse.trim().startsWith("<html")) {
              errMsg = "Astronomical calculation failed. The server responded with an HTML page, indicating a routing issue or platform redirect.";
            } else if (textResponse) {
              errMsg = `Backend error: ${textResponse.slice(0, 200)}`;
            } else {
              errMsg = `Backend returned status ${calcRes.status}: ${calcRes.statusText}`;
            }
          }
        } catch (e) {
          errMsg = `Backend error ${calcRes.status}: ${calcRes.statusText}`;
        }
        throw new Error(errMsg);
      }

      const calcContentType = calcRes.headers.get("content-type");
      if (!calcContentType || !calcContentType.includes("application/json")) {
        const textResponse = await calcRes.text();
        if (textResponse.trim().startsWith("<!doctype") || textResponse.trim().startsWith("<html")) {
          throw new Error("Astronomical backend returned HTML content instead of alignment data, indicating a layout routing or platform redirect issue.");
        } else {
          throw new Error("Astronomical backend did not return a valid JSON payload.");
        }
      }

      const calcData = await calcRes.json();
      calcData.placeName = formData.placeName; // preserve full location nomenclature
      setCalculations(calcData);

      // 2. Cascade calculations to Gemini for lineage and spiritual narrative structure
      const readRes = await fetch("/api/astrology/reading", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          birthDate: formData.birthDate,
          birthTime: formData.birthTime,
          latitude: formData.latitude,
          longitude: formData.longitude,
          calculations: calcData,
        }),
      });

      if (!readRes.ok) {
        let errMsg = "Stellar alignment translation on Gemini engine failed.";
        try {
          const contentType = readRes.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errData = await readRes.json();
            errMsg = errData.error || errMsg;
          } else {
            const textResponse = await readRes.text();
            if (textResponse.trim().startsWith("<!doctype") || textResponse.trim().startsWith("<html")) {
              errMsg = "Stellar alignment translation on Gemini engine failed, returning HTML. This often signifies a platform login redirect or an API key configuration issue.";
            } else if (textResponse) {
              errMsg = `Gemini engine error: ${textResponse.slice(0, 200)}`;
            } else {
              errMsg = `Gemini returned status ${readRes.status}: ${readRes.statusText}`;
            }
          }
        } catch (e) {
          errMsg = `Gemini engine response error (${readRes.status})`;
        }
        throw new Error(errMsg);
      }

      const readContentType = readRes.headers.get("content-type");
      if (!readContentType || !readContentType.includes("application/json")) {
        const textResponse = await readRes.text();
        if (textResponse.trim().startsWith("<!doctype") || textResponse.trim().startsWith("<html")) {
          throw new Error("The Gemini engine returned HTML instead of a personalized reading. Please open the Secrets panel and configure your GEMINI_API_KEY.");
        } else {
          throw new Error("The Gemini engine returned an unexpected non-JSON response payload.");
        }
      }

      const readData = await readRes.json();
      setReading(readData);

      // Notify and route in Android simulation mode
      if (typeof window !== "undefined" && (window as any).dispatchAndroidNotification) {
        (window as any).dispatchAndroidNotification(
          "🌌 Alignment Successful",
          "Your multidimensional Soul Blueprint has been compiled."
        );
      }
      setAndroidTab("scroll"); // Shift to results tab automatically of Android mockup
    } catch (err: any) {
      console.error(err);
      setError(err?.message || "An unexpected planetary signal disruption has occurred.");
    } finally {
      setIsCalculating(false);
    }
  };

  const handleReset = () => {
    setCalculations(null);
    setReading(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#05020a] text-slate-100 font-sans pb-20 relative select-none overflow-x-hidden" id="app_frame_container">
      {/* Immersive Background Gradients */}
      <div className="cosmic-bg absolute inset-0 z-0 pointer-events-none" />
      <div className="nebula absolute inset-0 z-0 pointer-events-none" />
      {/* Dynamic stars elements overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-15 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_60%,transparent_100%)] z-0" />

      {/* Floating View Toggler - Fixed at bottom right for easy testing */}
      <div className="fixed bottom-6 right-6 z-[100] flex bg-black/75 backdrop-blur-md border border-purple-500/25 p-1.5 rounded-2xl gap-1.5 shadow-[0_4px_30px_rgba(123,47,247,0.3)] select-none">
        <button
          onClick={() => setViewMode("desktop")}
          className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 ${
            viewMode === "desktop"
              ? "bg-purple-600/35 text-white border border-purple-500/40 font-semibold shadow-inner"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <span>🖥️ Desktop Desk</span>
        </button>
        <button
          onClick={() => setViewMode("android")}
          className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-mono font-bold tracking-wider uppercase transition-all flex items-center gap-1.5 ${
            viewMode === "android"
              ? "bg-purple-600/35 text-white border border-purple-500/40 font-semibold shadow-inner animate-pulse"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <span>📱 Android App</span>
        </button>
      </div>

      {viewMode === "desktop" ? (
        /* ==================== DESKTOP / FLUID WEB LAYOUT ==================== */
        <div key="desktop-viewport">
          {/* Primary header navbar */}
          <header className="border-b border-white/5 bg-black/40 backdrop-blur-xl sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 flex flex-col md:flex-row gap-4 items-center justify-between relative z-10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full border border-purple-500/50 flex items-center justify-center text-xs text-purple-300 font-semibold font-mono bg-purple-950/20 shadow-[0_0_15px_rgba(123,47,247,0.3)] animate-pulse">
                  A
                </div>
                <div>
                  <h1 className="text-xl md:text-2xl font-light tracking-[0.2em] text-white font-display">
                    AETHERIAL COSMOS
                  </h1>
                  <p className="text-[10px] text-purple-300/60 uppercase tracking-widest mt-0.5">
                    Multimodal Alignment Engine • v2.4 (Material Edition)
                  </p>
                </div>
              </div>

              {/* Clock feed in margins & support actions */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setIsDonationOpen(true)}
                  className="cursor-pointer flex items-center gap-2 bg-purple-600/15 hover:bg-purple-600/25 border border-purple-500/40 text-purple-200 text-xs font-mono font-bold uppercase tracking-widest px-4 py-2 rounded-xl backdrop-blur-md shadow-[0_0_15px_rgba(123,47,247,0.15)] transition-all active:scale-95"
                  id="header_donate_button"
                >
                  <Heart className="w-3.5 h-3.5 text-purple-450 fill-purple-500/10 animate-pulse" />
                  <span>Support Cosmos (Donate)</span>
                </button>

                <div className="flex items-center gap-3 font-mono text-[10px] text-slate-400 bg-black/40 border border-white/10 px-4 py-2 rounded-xl backdrop-blur-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span className="glow-cyan text-cyan-300 tracking-wider">UTC PRECESSION FEED:</span>
                  <span className="text-slate-300">{currentTime || "Calibrating..."}</span>
                </div>
              </div>
            </div>
          </header>

          {/* Main app body */}
          <main className="max-w-7xl mx-auto px-4 md:px-8 pt-10 relative z-10">
            <AnimatePresence mode="wait">
              {!calculations || !reading ? (
                /* STAGE 1: INTRO AND BIRTH DATA CAPTURE */
                <motion.div
                  key="intro-stage"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="space-y-10"
                >
                  <div className="text-center max-w-2xl mx-auto space-y-4">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-950/30 text-xs text-indigo-400 border border-indigo-500/10 font-mono font-semibold">
                      <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300/20" /> Traditional • Draconic • Current Transits
                    </div>
                    <h2 className="text-4xl md:text-5xl font-semibold tracking-tight font-display text-slate-100">
                      Starseed Origin & Transit Matrix
                    </h2>
                    <p className="text-slate-400 text-sm md:text-base leading-relaxed font-sans max-w-xl mx-auto">
                      Cross-reference multiple star chart modalities and fixed-star precessions to decode your stellar lineages and resolve spiritual evolutionary steps.
                    </p>
                  </div>

                  {/* Warnings diagnostics segment */}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="max-w-md mx-auto p-4 bg-rose-950/15 border border-rose-500/20 text-rose-300 rounded-xl text-xs flex items-start gap-3 shadow-md"
                    >
                      <ShieldAlert className="w-5 h-5 shrink-0" />
                      <div className="space-y-1">
                        <strong className="font-semibold block">Cosmic Signal Interference:</strong>
                        <span>{error}</span>
                      </div>
                    </motion.div>
                  )}

                  {/* Primary Form */}
                  <BirthForm onSubmit={handleCalculate} isLoading={isCalculating} />
                </motion.div>
              ) : (
                /* STAGE 2: VISUAL CHART AND DETAILED READING */
                <motion.div
                  key="dashboard-stage"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-10"
                >
                  {/* Back navigation */}
                  <div className="flex items-center justify-between border-b border-indigo-950/40 pb-4">
                    <button
                      onClick={handleReset}
                      className="cursor-pointer flex items-center gap-2 text-xs font-mono font-semibold hover:text-indigo-400 text-slate-400 border border-slate-800 bg-slate-950/40 px-3 py-2 rounded-lg transition-all"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Start New Astromapping
                    </button>

                    <div className="text-xs text-slate-500 font-mono hidden sm:block">
                      Descendent Target: <span className="text-indigo-300 font-semibold">{calculations.placeName}</span>
                    </div>
                  </div>

                  {/* Transit Wheel Concentric Alignment Track */}
                  <section className="space-y-4">
                    <h3 className="text-xs uppercase tracking-widest text-slate-500 font-mono font-semibold flex items-center gap-1.5">
                      <Compass className="w-4 h-4 text-indigo-400" /> Interactive Cosmic Transit Track
                    </h3>
                    <TransitWheel
                      natalChart={calculations.natalTropical}
                      draconicChart={calculations.natalDraconic}
                      initialTransitChart={calculations.currentTransit}
                      coordinates={calculations.coordinates}
                    />
                  </section>

                  {/* Detailed Gemini Readings Dashboard */}
                  <section className="space-y-4" id="readings_dashboard_section">
                    <h3 className="text-xs uppercase tracking-widest text-slate-500 font-mono font-semibold flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-indigo-400" /> Narrative Deep Interpretations
                    </h3>
                    <ReadingDashboard calculations={calculations} reading={reading} />
                  </section>
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      ) : (
        /* ==================== HIGH-FIDELITY ANDROID APP PREVIEW SIMULATOR ==================== */
        <div key="android-viewport" className="flex flex-col lg:flex-row items-center justify-center min-h-[85vh] gap-8 py-6 relative z-10 px-4">
          
          {/* Left Panel: Android Dev Console telemetry logs */}
          <div className="hidden lg:flex flex-col w-[350px] space-y-4 text-slate-400 text-[11px] font-mono bg-black/60 border border-white/5 p-6 rounded-2xl">
            <div className="flex items-center gap-2 text-purple-300 font-bold uppercase tracking-widest text-[9.5px]">
              <Cpu className="w-4 h-4 text-purple-400 animate-spin-slow" /> Android Simulation Core
            </div>
            <p className="leading-relaxed">
              Interacting with a pre-release virtualized Android build of <span className="text-white font-semibold">Aetherial Cosmos v2.4 (Material You Edition)</span>.
            </p>
            
            <div className="border-t border-white/5 pt-3.5 space-y-2 text-[10px]">
              <div className="flex justify-between">
                <span>Target Architecture:</span>
                <span className="text-purple-300">ARM64-v8a</span>
              </div>
              <div className="flex justify-between">
                <span>Material Theme:</span>
                <span className="text-purple-300">Cosmic Plum (Adaptive)</span>
              </div>
              <div className="flex justify-between">
                <span>Precession Model:</span>
                <span className="text-purple-300">Fixed Star J2000.0</span>
              </div>
              <div className="flex justify-between">
                <span>App Server URL:</span>
                <span className="text-indigo-400 truncate w-32 text-right">Localhost:3000</span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" /> Online
                </span>
              </div>
            </div>

            <div className="border-t border-white/5 pt-3.5 space-y-1.5">
              <span className="text-[9.5px] text-slate-500 font-semibold block uppercase">Simulation Logs:</span>
              <div className="bg-black/40 p-3 rounded-lg border border-white/5 h-28 overflow-y-auto font-mono text-[9px] text-indigo-300/60 space-y-1.5 scrollbar-none">
                {androidSimulationLogs.map((log, idx) => (
                  <div key={idx} className="leading-snug">
                    <span className="text-slate-600 mr-1">&gt;</span>{log}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Android Mobile Smartphone Shape Framer Layout */}
          <div className="relative" id="android-device-bezel-frame">
            {/* Outer Bezel Shape */}
            <div className="w-[365px] h-[730px] bg-[#070313] rounded-[44px] border-[10px] border-slate-900 shadow-[0_0_60px_rgba(123,47,247,0.4)] flex flex-col relative overflow-hidden" id="simulated_android_screen_root">
              
              {/* Punch Hole speaker and camera bar */}
              <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-5.5 bg-slate-900 rounded-full z-50 flex items-center justify-between px-3">
                <div className="w-2 h-2 rounded-full bg-blue-900 border border-slate-800" /> {/* Lens */}
                <div className="w-10 h-0.5 bg-slate-800 rounded-full" /> {/* Ear Slot */}
                <div className="w-1 h-1 rounded-full bg-purple-950" />
              </div>

              {/* A. Status Bar */}
              <div className="h-10 shrink-0 bg-[#05020a]/90 text-slate-300 text-[10px] font-mono px-6 flex items-center justify-between border-b border-white/5 relative z-40 selection:bg-transparent">
                <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <div className="flex items-center gap-1.5">
                  <Wifi className="w-3.5 h-3.5 text-slate-300" />
                  <Signal className="w-3.5 h-3.5 text-slate-300" />
                  <div className="flex items-center gap-0.5">
                    <Battery className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-[9px]">98%</span>
                  </div>
                </div>
              </div>

              {/* B. Dropdown Push Alerts System inside Simulator */}
              <AnimatePresence>
                {androidNotification && (
                  <motion.div
                    initial={{ opacity: 0, y: -50, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -50, scale: 0.9 }}
                    onClick={() => setAndroidNotification(null)}
                    className="absolute top-12 left-2.5 right-2.5 bg-black/95 border border-purple-500/40 p-3.5 rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.85)] z-50 flex items-start gap-2.5 cursor-pointer select-none"
                  >
                    <div className="w-7 h-7 rounded-full bg-purple-900/40 border border-purple-500/20 flex items-center justify-center text-purple-300 shrink-0">
                      <Bell className="w-3.5 h-3.5 text-purple-305 animate-bounce" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono font-semibold uppercase tracking-wider text-purple-300">AETHERIAL SYSTEM</span>
                        <span className="text-[8px] font-mono text-slate-500">now</span>
                      </div>
                      <h5 className="text-[10.5px] font-bold text-slate-200 mt-0.5">{androidNotification.title}</h5>
                      <p className="text-[9.5px] text-slate-400 leading-normal truncate">{androidNotification.body}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* C. App Screen Scroll Container */}
              <div className="flex-1 overflow-y-auto scrollbar-none p-4 pb-20 space-y-4">
                {androidTab === "descent" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between py-1 border-b border-white/5 mb-2 selection:bg-transparent">
                      <div className="text-left space-y-0.5">
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-950/30 text-[8px] text-purple-300 font-mono border border-purple-500/10">
                          <Star className="w-2 h-2 text-amber-350" /> Live Orbit Node
                        </div>
                        <h3 className="text-xs font-bold tracking-tight text-white font-display uppercase">Aetherial Descent</h3>
                      </div>
                      
                      <button
                        onClick={() => setIsDonationOpen(true)}
                        className="cursor-pointer flex items-center justify-center gap-1 bg-purple-600/15 hover:bg-purple-600/30 border border-purple-500/35 px-2.5 py-1.5 rounded-full text-[8.5px] text-purple-200 font-mono tracking-wider transition-all"
                        title="Donate to Cosmos"
                      >
                        <Heart className="w-2.5 h-2.5 text-purple-450 fill-purple-500/10 animate-pulse" /> Support
                      </button>
                    </div>
                    <p className="text-[9.5px] text-slate-450 leading-relaxed text-center px-2">
                      Align temporal and spatial coordinates of descent to decode cellular starseed templates.
                    </p>
                    <BirthForm onSubmit={handleCalculate} isLoading={isCalculating} />
                  </div>
                )}

                {androidTab === "transit" && (
                  <div className="space-y-4">
                    {calculations ? (
                      <div className="space-y-4">
                        <div className="text-center py-1 space-y-1">
                          <h3 className="text-xs uppercase font-light tracking-widest text-slate-300">Concentric Transit Tracking</h3>
                          <p className="text-[9px] text-slate-500 font-mono">Comparing Tropical Ego & Draconic Soul</p>
                        </div>
                        <div className="scale-90 origin-top bg-black/20 p-2 rounded-2xl border border-white/5">
                          <TransitWheel
                            natalChart={calculations.natalTropical}
                            draconicChart={calculations.natalDraconic}
                            initialTransitChart={calculations.currentTransit}
                            coordinates={calculations.coordinates}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-28 space-y-4">
                        <Compass className="w-10 h-10 text-slate-700 mx-auto animate-spin-slow" />
                        <div className="space-y-1 px-4">
                          <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-widest font-mono">No Local Alignment</h4>
                          <p className="text-[9.5px] text-slate-500 leading-relaxed">
                            Please calibrate your descent coordinates in the <strong className="text-purple-300">Descent Form</strong> first.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {androidTab === "scroll" && (
                  <div className="space-y-4">
                    {calculations && reading ? (
                      <ReadingDashboard calculations={calculations} reading={reading} />
                    ) : (
                      <div className="text-center py-28 space-y-4">
                        <Sparkles className="w-10 h-10 text-slate-700 mx-auto animate-pulse" />
                        <div className="space-y-1 px-4">
                          <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-widest font-mono">Blueprint Uncalculated</h4>
                          <p className="text-[9.5px] text-slate-500 leading-relaxed">
                            Please trigger calculations under the <strong className="text-purple-300">Descent Tab</strong> to load your soul contract summaries.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {androidTab === "system" && (
                  <div className="space-y-4">
                    <div className="bg-black/40 border border-white/5 p-4 rounded-2xl space-y-3">
                      <h4 className="text-xs font-semibold font-mono text-purple-300 uppercase tracking-widest flex items-center gap-1.5 pb-2 border-b border-white/5">
                        <Sliders className="w-4 h-4" /> System Environment
                      </h4>
                      
                      <div className="space-y-2.5 font-mono text-[9.5px] text-slate-400">
                        <div className="flex justify-between items-center py-0.5">
                          <span>Device Version</span>
                          <span className="text-slate-200">Android 14 (API 34)</span>
                        </div>
                        <div className="flex justify-between items-center py-0.5">
                          <span>Framework Mode</span>
                          <span className="text-slate-200">React 19 + HMR Disabled</span>
                        </div>
                        <div className="flex justify-between items-center py-0.5">
                          <span>Fixed Star Orb:</span>
                          <span className="text-yellow-400 font-bold">2.50° (J2000)</span>
                        </div>
                        <div className="flex justify-between items-center py-0.5">
                          <span>Gemini Node Route</span>
                          <span className="text-cyan-400">gemini-3.5-flash</span>
                        </div>
                        <div className="flex justify-between items-center py-0.5">
                          <span>Vibration Layer</span>
                          <span className="text-emerald-400">Multidimensional</span>
                        </div>
                      </div>
                    </div>

                    {calculations && (
                      <button
                        onClick={handleReset}
                        className="cursor-pointer w-full flex items-center justify-center gap-2 py-3 bg-rose-950/20 hover:bg-rose-950/30 text-rose-300 font-bold text-xs uppercase tracking-widest rounded-xl transition-all border border-rose-500/25 active:scale-95 text-[10px]"
                      >
                        <RefreshCw className="w-3.5 h-3.5" /> Reset Calculations State
                      </button>
                    )}

                    <div className="p-4 bg-purple-950/20 border border-purple-500/15 rounded-2xl text-center space-y-2">
                      <Heart className="w-4 h-4 text-purple-400 mx-auto animate-pulse" />
                      <span className="text-[10px] font-mono tracking-widest text-purple-200 uppercase block font-bold">Support Celestial Operations</span>
                      <p className="text-[9.5px] text-slate-450 leading-normal">
                        Help offset physical server expenses. Processes securely via your encrypted card on file.
                      </p>
                      <button
                        onClick={() => setIsDonationOpen(true)}
                        className="cursor-pointer w-full py-2 bg-purple-600 hover:bg-purple-700 text-white font-mono font-bold text-[9.5px] rounded-xl tracking-wider uppercase transition-all border border-purple-500 hover:scale-[1.02] active:scale-95 shadow-[0_4px_12px_rgba(123,47,247,0.3)] mt-1"
                      >
                        Donate Securely
                      </button>
                    </div>

                    <div className="p-4 bg-[#140b2d]/50 border border-purple-500/10 rounded-2xl text-center space-y-1.5">
                      <span className="text-[9px] font-mono tracking-widest text-purple-300 uppercase block">Cosmic Starseed</span>
                      <p className="text-[9.5px] text-slate-500 leading-normal">
                        Designed with love for celestial vagabond species to decode their physical timelines and ancient soul lineages.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Floating Action Buttons for quick Print/Email access on mobile */}
              {androidTab === "scroll" && calculations && reading && (
                <div className="absolute bottom-20 right-4 flex flex-col gap-2.5 z-40">
                  <button
                    onClick={() => {
                      const printBtn = document.getElementById("print_astral_scroll_btn");
                      if (printBtn) {
                        printBtn.click();
                      } else {
                        // fallback helper
                        window.print();
                      }
                    }}
                    className="cursor-pointer w-11 h-11 rounded-full bg-purple-600 border border-purple-500/50 shadow-[0_4px_15px_rgba(123,47,247,0.4)] flex items-center justify-center text-white active:scale-90 transition-all hover:bg-purple-700"
                    title="Export Scroll (Print)"
                  >
                    <Printer className="w-5 h-5 text-purple-100" />
                  </button>
                  <button
                    onClick={() => {
                      const emailBtn = document.getElementById("email_astral_scroll_btn");
                      if (emailBtn) {
                        emailBtn.click();
                      }
                    }}
                    className="cursor-pointer w-11 h-11 rounded-full bg-indigo-600 border border-indigo-500/50 shadow-[0_4px_15px_rgba(79,70,229,0.4)] flex items-center justify-center text-white active:scale-90 transition-all hover:bg-indigo-700 animate-pulse"
                    title="Email My Scroll"
                  >
                    <Mail className="w-5 h-5 text-indigo-100" />
                  </button>
                </div>
              )}

              {/* D. Android Material Design 3 Bottom Navigation Pills bar */}
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-[#04010a]/95 border-t border-white/5 px-2 flex items-center justify-around z-40 selection:bg-transparent" id="android-m3-navigation-bar">
                {[
                  { id: "descent", label: "Descent", icon: Calendar },
                  { id: "transit", label: "Transits", icon: Compass },
                  { id: "scroll", label: "Scroll", icon: Sparkles },
                  { id: "system", label: "System", icon: Sliders },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = androidTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setAndroidTab(tab.id as any)}
                      className="flex flex-col items-center justify-center flex-1 py-1 transition-all outline-none"
                    >
                      <div className="relative flex items-center justify-center px-4 py-0.5">
                        {active && (
                          <motion.div
                            layoutId="active-pill-simulation"
                            className="absolute w-12 h-5.5 bg-purple-500/15 rounded-full border border-purple-500/25 -z-10"
                            transition={{ type: "spring", stiffness: 350, damping: 25 }}
                          />
                        )}
                        <Icon className={`w-4 h-4 transition-all ${active ? "text-purple-300" : "text-slate-500 hover:text-slate-400"}`} />
                      </div>
                      <span className={`text-[8px] font-mono mt-1 ${active ? "text-purple-300 font-semibold" : "text-slate-500"}`}>
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Humble Footer */}
      {viewMode === "desktop" && (
        <footer className="max-w-7xl mx-auto px-4 md:px-8 border-t border-indigo-950/20 pt-8 mt-20 text-center text-[10px] text-slate-600 font-mono tracking-widest uppercase selection:bg-transparent">
          <span>© Cosmic Starseed Birth Chart Engine • Dynamic Precession Epoch ({new Date().getFullYear()})</span>
        </footer>
      )}

      {/* Security-Cleared Contribution Drawer Modal */}
      <DonationModal 
        isOpen={isDonationOpen} 
        onClose={() => setIsDonationOpen(false)} 
        userEmail="Peter.B.Holt@gmail.com"
        onSuccessNotification={(window as any).dispatchAndroidNotification || undefined}
      />
    </div>
  );
}
