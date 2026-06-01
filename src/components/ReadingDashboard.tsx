/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  Star,
  Award,
  BookOpen,
  Shuffle,
  Grid,
  Zap,
  ChevronRight,
  Sparkles,
  Compass,
  CheckCircle,
  TrendingUp,
  Printer,
  ChevronDown,
  Mail,
  Send,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Aspect, StarseedAlignment, ZODIAC_SIGNS } from "../utils/astrology.js";

interface ServiceReading {
  natalSynthesis: string;
  starseedCore: string;
  lineages: Array<{
    starSystem: string;
    connectionType: string;
    matchedPlanets: string[];
    galacticHistory: string;
    incarnationMission: string;
    resonanceSymptoms: string[];
  }>;
  tropicalBreakdown: Array<{
    planetName: string;
    zodiacPlacement: string;
    meaning: string;
  }>;
  draconicBreakdown: Array<{
    planetName: string;
    zodiacPlacement: string;
    meaning: string;
  }>;
  currentTransitInfluence: Array<{
    transitInfluence: string;
    intensity: string;
    spiritualLesson: string;
  }>;
  actionableImplications: Array<{
    practiceName: string;
    objective: string;
    steps: string[];
  }>;
  spiritualEvolutionStatement: string;
}

interface ReadingDashboardProps {
  calculations: {
    birthDateTime: string;
    placeName: string;
    coordinates: { latitude: number; longitude: number };
    starseedAlignments: StarseedAlignment[];
    natalAspects: Aspect[];
    transitAspects: Aspect[];
  };
  reading: ServiceReading;
}

export default function ReadingDashboard({ calculations, reading }: ReadingDashboardProps) {
  const [activeTab, setActiveTab] = useState<"lineage" | "charts" | "transits" | "scroll">("lineage");
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  // Email transmission state variables
  const [showEmailPopup, setShowEmailPopup] = useState(false);
  const [emailAddress, setEmailAddress] = useState("");
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [emailLogs, setEmailLogs] = useState<string[]>([]);
  const [activeLogIndex, setActiveLogIndex] = useState(0);

  // Toggle helper for accordions
  const toggleSection = (id: string) => {
    setExpandedSection(expandedSection === id ? null : id);
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailAddress || !emailAddress.includes("@")) {
      setEmailError("The email requires alignment. Please provide a valid address.");
      return;
    }

    setEmailLoading(true);
    setEmailError("");
    setEmailSuccess(false);
    setEmailLogs(["Acquiring stellar communication link..."]);
    setActiveLogIndex(0);

    try {
      const response = await fetch("/api/astrology/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailAddress,
          placeName: calculations.placeName,
          birthDateTime: calculations.birthDateTime,
          starseedCount: calculations.starseedAlignments.length,
          spiritualEvolutionStatement: reading.spiritualEvolutionStatement,
        }),
      });

      if (!response.ok) {
        let errMsg = "An ethereal link error occurred.";
        try {
          const contentType = response.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const errPayload = await response.json();
            errMsg = errPayload.error || errMsg;
          } else {
            const textResponse = await response.text();
            if (textResponse.trim().startsWith("<!doctype") || textResponse.trim().startsWith("<html")) {
              errMsg = "The server returned HTML instead of a JSON response. This may denote a server routing issue.";
            } else if (textResponse) {
              errMsg = `Mail relay error: ${textResponse.slice(0, 200)}`;
            } else {
              errMsg = `Mail relay returned status ${response.status}: ${response.statusText}`;
            }
          }
        } catch (e) {
          errMsg = `Mail relay error (${response.status})`;
        }
        throw new Error(errMsg);
      }

      const resContentType = response.headers.get("content-type");
      if (!resContentType || !resContentType.includes("application/json")) {
        const textResponse = await response.text();
        if (textResponse.trim().startsWith("<!doctype") || textResponse.trim().startsWith("<html")) {
          throw new Error("Mail relay returned HTML instead of a valid confirmation payload.");
        } else {
          throw new Error("Mail relay responded with an unexpected payload format.");
        }
      }

      const data = await response.json();
      
      if (data.transmissionLogs && data.transmissionLogs.length > 0) {
        let currentIdx = 0;
        setEmailLogs((prev) => [...prev, ...data.transmissionLogs]);
        
        const logTimer = setInterval(() => {
          currentIdx++;
          setActiveLogIndex(currentIdx);
          if (currentIdx >= data.transmissionLogs.length) {
            clearInterval(logTimer);
            setEmailSuccess(true);
            setEmailLoading(false);
            // Trigger Android simulation notification if dispatch handler is configured globally
            if (typeof window !== "undefined" && (window as any).dispatchAndroidNotification) {
              (window as any).dispatchAndroidNotification(
                "📨 Celestial Email Dispatched",
                `Your soul blueprint has been beamed to ${emailAddress}`
              );
            }
          }
        }, 850);
      } else {
        setEmailSuccess(true);
        setEmailLoading(false);
      }
    } catch (err: any) {
      console.error(err);
      setEmailError(err.message || "Planetary atmospheric interference blocked transmission.");
      setEmailLoading(false);
    }
  };

  // Printable window helper
  const handlePrint = () => {
    const printContent = document.getElementById("printable_scroll_content");
    const windowUrl = "about:blank";
    const uniqueName = new Date().getTime();
    const printWindow = window.open(windowUrl, uniqueName.toString(), "left=50,top=50,width=800,height=900");
    
    if (printWindow && printContent) {
      printWindow.document.write(`
        <html>
          <head>
            <title>My Cosmic Starseed Birth Scroll</title>
            <style>
              body {
                background-color: #0b0f19;
                color: #e2e8f0;
                font-family: system-ui, -apple-system, sans-serif;
                padding: 40px;
                max-width: 800px;
                margin: 0 auto;
                line-height: 1.6;
              }
              h1 { color: #818cf8; font-size: 28px; text-align: center; border-bottom: 2px solid #312e81; padding-bottom: 15px; margin-bottom: 30px; letter-spacing: 1px; }
              h2 { color: #c084fc; font-size: 20px; border-bottom: 1px solid #1e1b4b; padding-bottom: 5px; margin-top: 40px; }
              h3 { color: #60a5fa; font-size: 16px; margin-top: 25px; margin-bottom: 5px; }
              .meta-box { border: 1px solid #312e81; background-color: rgba(49, 46, 129, 0.2); padding: 20px; rounded: 10px; margin-bottom: 30px; text-align: center; border-radius: 8px;}
              .accent-text { color: #f472b6; font-style: italic; text-align: center; font-size: 18px; margin: 30px 0; border-left: 3px solid #f472b6; padding-left: 15px; }
              .badge { background: #312e81; font-family: monospace; padding: 2px 8px; border-radius: 4px; font-size: 11px; margin-right: 5px; color: #a5b4fc; }
              .lineage-card { border: 1px dashed #4c1d95; background-color: rgba(76, 29, 149, 0.1); padding: 15px; border-radius: 8px; margin-bottom: 20px; }
              ul { padding-left: 20px; }
              li { margin-bottom: 6px; }
              .footer { text-align: center; margin-top: 50px; font-size: 11px; color: #64748b; border-top: 1px solid #1e1b4b; padding-top: 20px; }
            </style>
          </head>
          <body>
            <h1>COSMIC STARSEED BLUEPRINT</h1>
            <div class="meta-box">
              <strong>Native Identity Timeline:</strong> ${calculations.birthDateTime}<br/>
              <strong>Point of Descent:</strong> ${calculations.placeName} (Lat: ${calculations.coordinates.latitude}° / Lng: ${calculations.coordinates.longitude}°)<br/>
              <strong>Stellar Alignments Count:</strong> ${calculations.starseedAlignments.length} portals unlocked
            </div>

            <h2>I. THE COSMIC CONCURRENT SYNTHESIS</h2>
            <p>${reading.natalSynthesis}</p>

            <h2>II. STARSEED SOUL CORE</h2>
            <p>${reading.starseedCore}</p>

            <h2>III. MATRICES OF ACCREDITED LINEAGES</h2>
            ${reading.lineages.length > 0 ? reading.lineages.map(l => `
              <div class="lineage-card">
                <h3>🌌 ${l.starSystem} Connection</h3>
                <p><strong>Alignment Shift:</strong> ${l.connectionType}</p>
                <p><strong>Cosmological Lore & History:</strong><br/>${l.galacticHistory}</p>
                <p><strong>Incarnation Mandate:</strong><br/>${l.incarnationMission}</p>
                <p><strong>Resonance Activation Symptoms:</strong></p>
                <ul>
                  ${l.resonanceSymptoms.map(symp => `<li>${symp}</li>`).join("")}
                </ul>
              </div>
            `).join("") : `<p>Direct galactic connections are integrated silently. No overt geometric conjunctions within 2.5° orbs were precessed during date computation.</p>`}

            <h2>IV. TROPICAL spheric ego INTERFACES</h2>
            <ul>
              ${reading.tropicalBreakdown.map(b => `
                <li><strong>${b.planetName} [${b.zodiacPlacement}]:</strong> ${b.meaning}</li>
              `).join("")}
            </ul>

            <h2>V. DRACONIC VIBRATIONAL SPIRIT BLUEPRINT</h2>
            <ul>
              ${reading.draconicBreakdown.map(b => `
                <li><strong>${b.planetName} [${b.zodiacPlacement}]:</strong> ${b.meaning}</li>
              `).join("")}
            </ul>

            <h2>VI. ACTIVE INFLUENCES & CURRENT TRANSITS</h2>
            <ul>
              ${reading.currentTransitInfluence.map(t => `
                <li><strong>${t.transitInfluence} [Intensity: ${t.intensity}]:</strong> ${t.spiritualLesson}</li>
              `).join("")}
            </ul>

            <h2>VII. BLUEPRINT FOR HIGH-FREQUENCY INTEGRATION</h2>
            ${reading.actionableImplications.map(p => `
              <div style="margin-bottom: 25px;">
                <strong>Practice: ${p.practiceName}</strong><br/>
                <em>Objective: ${p.objective}</em>
                <ul>
                  ${p.steps.map(s => `<li>${s}</li>`).join("")}
                </ul>
              </div>
            `).join("")}

            <div class="accent-text">
              "${reading.spiritualEvolutionStatement}"
            </div>

            <div class="footer">
              Precessed dynamically via Cosmic Starseed Calculator using real-time J2000.0 astronomical formulas.
            </div>
            <script>window.print();</script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="space-y-8" id="analysis_portal_root">
      {/* Intro Header banner */}
      <div className="relative glass-panel rounded-3xl p-6 lg:p-8 overflow-hidden shadow-2xl relative">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row gap-6 md:items-center justify-between relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-950/30 text-xs font-semibold text-purple-300 border border-purple-500/30">
              <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" /> Galactic Gateway Active
            </div>
            <h2 className="text-2xl md:text-3xl font-light tracking-wide text-slate-100 font-sans">
              SOUL BLUEPRINT INTERPRETATIONS
            </h2>
            <p className="text-slate-400 text-xs max-w-2xl leading-relaxed">
              Ascension planetary alignments mapped successfully. Here is the multidimensional cross-referenced summary of your cosmic origin codes and stargate gateways.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 self-start md:self-center">
            <button
              onClick={handlePrint}
              id="print_astral_scroll_btn"
              className="cursor-pointer flex items-center justify-center gap-2 px-4 py-2.5 bg-purple-600/20 hover:bg-purple-600/30 text-purple-200 font-bold text-xs rounded-xl tracking-wider uppercase transition-all border border-purple-500/40 active:scale-95 shadow-sm"
            >
              <Printer className="w-4 h-4 text-purple-400" /> Export Astral Scroll
            </button>

            <button
              onClick={() => setShowEmailPopup(true)}
              id="email_astral_scroll_btn"
              className="cursor-pointer flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-200 font-bold text-xs rounded-xl tracking-wider uppercase transition-all border border-indigo-500/40 active:scale-95 shadow-sm"
            >
              <Mail className="w-4 h-4 text-indigo-405" /> Email My Scroll
            </button>
          </div>
        </div>

        {/* Hidden area to copy from for print */}
        <div id="printable_scroll_content" className="hidden" />

        {/* Brief Overview Stats Bento */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8 border-t border-white/5 pt-6 relative z-10">
          <div className="bg-black/30 border border-white/5 rounded-xl p-4">
            <span className="text-[9px] uppercase font-mono tracking-widest text-slate-400 font-semibold block">Origin Signature</span>
            <span className="text-sm font-semibold text-purple-300 block mt-1 glow-cyan">
              {calculations.starseedAlignments.length > 0
                ? `${calculations.starseedAlignments[0].lineage} Dominant`
                : "Seeded Catalyst Integration Mode"}
            </span>
          </div>
          <div className="bg-black/30 border border-white/5 rounded-xl p-4">
            <span className="text-[9px] uppercase font-mono tracking-widest text-slate-400 font-semibold block">Port of Descent</span>
            <span className="text-sm font-semibold text-purple-300 block -ml-4 mt-[5px] pt-[-1px] w-[71px] h-[50px] truncate" title={calculations.placeName}>
              {calculations.placeName}
            </span>
          </div>
          <div className="bg-black/30 border border-white/5 rounded-xl p-4">
            <span className="text-[9px] uppercase font-mono tracking-widest text-slate-400 font-semibold block">Active Portals Conjunctions</span>
            <span className="text-sm font-semibold text-purple-300 block mt-1">
              {calculations.starseedAlignments.length} Star Systems Aligned
            </span>
          </div>
        </div>
      </div>

      {/* Synthesis Scroll Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 -mt-6">
        <div className="glass-panel rounded-2xl p-6 relative">
          <div className="absolute top-4 right-4 text-emerald-450 bg-emerald-500/10 rounded-full p-2">
            <Compass className="w-5 h-5 text-emerald-400" />
          </div>
          <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-widest font-mono block border-b border-white/5 pb-2.5 mb-3.5">
            The Concurrent Synthesis
          </h3>
          <p className="text-slate-300 text-sm leading-relaxed font-sans">{reading.natalSynthesis}</p>
        </div>

        <div className="glass-panel rounded-2xl p-6 relative">
          <div className="absolute top-4 right-4 text-purple-400 bg-purple-500/10 rounded-full p-2">
            <Award className="w-5 h-5 text-purple-305" />
          </div>
          <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-widest font-mono block border-b border-white/5 pb-2.5 mb-3.5">
            Primary Starseed Heritage
          </h3>
          <p className="text-slate-300 text-sm leading-relaxed font-sans">{reading.starseedCore}</p>
        </div>
      </div>

      {/* Tabs Navigation Dashboard */}
      <div className="space-y-4">
        {/* Slidable headers with scroll cue for compact screens */}
        <div className="flex items-center justify-between px-1 text-[10px] text-slate-400 font-mono uppercase tracking-widest leading-none select-none">
          <span>Active Chart Portals</span>
          <span className="flex md:hidden items-center gap-1.5 text-[9px] text-purple-400 font-semibold tracking-wider animate-pulse uppercase">
            Swipe for More Layers ⮕
          </span>
        </div>

        {/* Slidable glass tab list with scroll fade cues */}
        <div className="relative">
          {/* Subtle side indicators showing there is extra content */}
          <div className="absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-[#05020a] to-transparent pointer-events-none md:hidden z-10 opacity-80" />
          <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-[#05020a] to-transparent pointer-events-none md:hidden z-10 opacity-30" />

          <div 
            className="flex bg-black/40 border border-white/5 rounded-2xl p-1 overflow-x-auto scrollbar-none gap-1.5 snap-x scroll-smooth relative" 
            id="dashboard_tabs_bar"
          >
            {[
              { id: "lineage", label: "Galactic Lineages", icon: Sparkles },
              { id: "charts", label: "Interdimensional Map", icon: BookOpen },
              { id: "transits", label: "Active Transits", icon: Shuffle },
              { id: "scroll", label: "Activation Scroll", icon: Zap },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`cursor-pointer shrink-0 min-w-[230px] md:min-w-0 md:flex-1 flex items-center justify-center gap-2.5 px-6 py-3 rounded-xl text-xs uppercase font-light tracking-widest transition-all relative font-mono select-none snap-start ${
                    active
                      ? "bg-purple-600/20 text-purple-200 border border-purple-500/30 font-semibold shadow-inner"
                      : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent"
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? "text-purple-400 animate-pulse" : "text-slate-500"}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Contents Frame */}
        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* 1. GALACTIC LINEAGES PORTAL */}
              {activeTab === "lineage" && (
                <div className="space-y-6">
                  {reading.lineages.length > 0 ? (
                    <div className="grid grid-cols-1 gap-6">
                      {reading.lineages.map((lineage, idx) => {
                        const calculatedMatch = calculations.starseedAlignments.find(
                          (a) => a.lineage.toLowerCase().includes(lineage.starSystem.toLowerCase().split(" ")[0])
                        );
                        // Approximate match percentage dynamically for display aesthetics based on conjunction orbs
                        const orbVal = calculatedMatch ? calculatedMatch.orb : 1.8;
                        const matchPct = Math.round(98 - (orbVal * 15) + (Math.sin(idx) * 2));

                        return (
                          <div
                            key={lineage.starSystem}
                            className="glass-panel rounded-2xl p-6 space-y-4 transition-all hover:border-purple-500/20"
                          >
                            <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between border-b border-white/5 pb-3">
                              <div className="space-y-1">
                                <h4 className="text-xl font-light text-purple-300 tracking-wide">
                                  {lineage.starSystem} Lineage
                                </h4>
                                <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1 bg-black/35 border border-white/5 px-2.5 py-0.5 rounded-full w-fit">
                                  <Compass className="w-3 h-3 text-purple-400" /> Connection Mode: {lineage.connectionType || `Conjunction Alignment`}
                                </span>
                              </div>
                              <div className="flex items-center gap-3 self-start md:self-center pb-2 md:pb-0">
                                <div className="text-right">
                                  <span className="text-[9px] text-slate-500 font-mono">RESONANCE STATUS</span>
                                  <span className="text-base font-bold text-emerald-400 block font-mono glow-cyan">
                                    {matchPct}% Integrated
                                  </span>
                                </div>
                                <div className="w-10 h-10 rounded-full border border-purple-500/20 flex items-center justify-center bg-purple-950/20 text-purple-400">
                                  <Sparkles className="w-5 h-5 text-purple-300" />
                                </div>
                              </div>
                            </div>

                            {/* Lineage Info Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                              {/* Lore */}
                              <div className="space-y-2">
                                <h5 className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5 pt-1">
                                  <BookOpen className="w-3.5 h-3.5 text-purple-400" /> Cosmology & History
                                </h5>
                                <p className="text-slate-300 text-xs leading-relaxed font-sans">
                                  {lineage.galacticHistory}
                                </p>
                              </div>

                              {/* Mission */}
                              <div className="space-y-2">
                                <h5 className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1.5 pt-1">
                                  <Award className="w-3.5 h-3.5 text-purple-400" /> Incarnative Mandate
                                </h5>
                                <p className="text-slate-300 text-xs leading-relaxed font-sans">
                                  {lineage.incarnationMission}
                                </p>
                              </div>
                            </div>

                            {/* Activation Symptoms */}
                            <div className="border-t border-white/5 pt-4 mt-2">
                              <h5 className="text-[10px] font-semibold text-purple-400/80 uppercase tracking-widest font-mono mb-2">
                                Consciousness Resonance Symptoms:
                              </h5>
                              <div className="flex flex-wrap gap-2">
                                {lineage.resonanceSymptoms.map((symptom, sIdx) => (
                                  <span
                                    key={sIdx}
                                    className="text-xs bg-black/30 border border-white/5 text-slate-300 px-3 py-1.5 rounded-lg font-mono flex items-center gap-1.5"
                                  >
                                    <CheckCircle className="w-3 h-3 text-purple-400" /> {symptom}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="glass-panel rounded-2xl p-8 text-center space-y-4">
                      <Compass className="w-12 h-12 text-slate-600 mx-auto animate-pulse" />
                      <p className="text-slate-400 text-sm max-w-lg mx-auto leading-relaxed">
                        No direct starseed alignment configurations have been registered within standard high-fidelity orbs. Your soul operates as an Independent Cosmic Weaver, stabilizing crystalline frequencies globally rather than matching a single group.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* 2. INTERDIMENSIONAL MAP COMPARISON */}
              {activeTab === "charts" && (
                <div className="space-y-6">
                  <div className="p-4 bg-purple-950/20 border border-purple-500/20 rounded-xl">
                    <p className="text-xs text-purple-300 leading-relaxed font-mono">
                      <strong>Esoteric Key:</strong> The <strong>Tropical sphere</strong> maps your physical manifestation personality (Ego lens), while the <strong>Draconic sphere</strong> represents your absolute spirit archetype (True origin template). Select any planet node below to inspect has its meanings mutated.
                    </p>
                  </div>

                  {/* Tropical Natal Planets vs Draconic Natal Planets Side-By-Side Accordions */}
                  <div className="space-y-4">
                    {reading.tropicalBreakdown.map((tropicalPlanet, idx) => {
                      const draconicPlanet = reading.draconicBreakdown.find(
                        (d) => d.planetName.toLowerCase() === tropicalPlanet.planetName.toLowerCase()
                      );
                      const isExpanded = expandedSection === tropicalPlanet.planetName;

                      return (
                        <div
                          key={tropicalPlanet.planetName}
                          className={`border transition-all rounded-xl overflow-hidden ${
                            isExpanded ? "border-purple-500/30 bg-black/45" : "bg-black/20 border-white/5 hover:border-white/10"
                          }`}
                        >
                          {/* Accordion Trigger Header */}
                          <button
                            onClick={() => toggleSection(tropicalPlanet.planetName)}
                            className="cursor-pointer w-full flex items-center justify-between p-4 text-left font-sans text-slate-200"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
                              <span className="font-light text-sm tracking-widest text-slate-100 uppercase">
                                {tropicalPlanet.planetName} Alignment Mutation
                              </span>
                            </div>
                            <div className="flex items-center gap-4 text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                              <span className="hidden md:inline-block">Compare Dimension Shift</span>
                              <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? "rotate-180 text-purple-400" : ""}`} />
                            </div>
                          </button>

                          {/* Expansion Panel */}
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden border-t border-white/5"
                              >
                                <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6 bg-black/40">
                                  {/* Tropical Panel */}
                                  <div className="space-y-2 border-r border-white/5 pr-4">
                                    <div className="flex items-center gap-2 text-emerald-400">
                                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                      <span className="text-[9px] uppercase font-mono tracking-widest font-semibold">TROPICAL NATAL (PHYSICAL ARCHETYPE)</span>
                                    </div>
                                    <span className="text-xs font-semibold text-slate-300 block font-mono">
                                      Placement: {tropicalPlanet.zodiacPlacement}
                                    </span>
                                    <p className="text-slate-400 text-xs leading-relaxed font-sans pt-1">
                                      {tropicalPlanet.meaning}
                                    </p>
                                  </div>

                                  {/* Draconic Panel */}
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2 text-purple-400">
                                      <div className="w-1.5 h-1.5 rounded-full bg-purple-450" />
                                      <span className="text-[9px] uppercase font-mono tracking-widest font-semibold">DRACONIC ARCHETYPE (SOUL PURPOSE)</span>
                                    </div>
                                    <span className="text-xs font-semibold text-slate-300 block font-mono">
                                      Placement: {draconicPlanet?.zodiacPlacement || "Aries Alignment"}
                                    </span>
                                    <p className="text-slate-400 text-xs leading-relaxed font-sans pt-1">
                                      {draconicPlanet?.meaning || "The higher spiritual resonance shift outlines the deep cellular alignment representing higher planes."}
                                    </p>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 3. DYNAMIC TRANSITS GATE */}
              {activeTab === "transits" && (
                <div className="space-y-6">
                  {/* Transit correlations */}
                  <div className="grid grid-cols-1 gap-4">
                    {reading.currentTransitInfluence.map((transit, idx) => (
                      <div
                        key={idx}
                        className="bg-black/30 border border-white/5 rounded-2xl p-5 hover:border-cyan-500/30 transition-all flex flex-col md:flex-row gap-4 items-start justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-base font-light text-slate-200">
                              {transit.transitInfluence}
                            </span>
                            <span className={`text-[9px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-md border font-semibold ${
                              transit.intensity.toLowerCase() === "high"
                                ? "bg-red-950/20 border-red-500/30 text-red-400 glow-gold"
                                : "bg-black/40 border-white/5 text-slate-400"
                            }`}>
                              {transit.intensity} Intensity
                            </span>
                          </div>
                          <p className="text-slate-400 text-xs leading-relaxed font-sans">
                            {transit.spiritualLesson}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-cyan-400 bg-cyan-950/15 border border-cyan-500/30 px-3 py-1.5 rounded-xl shrink-0 self-start md:self-center glow-cyan">
                          <TrendingUp className="w-3.5 h-3.5 animate-pulse" /> Gate Activation
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Aspects Index Card */}
                  <div className="glass-panel rounded-2xl p-6 space-y-4">
                    <h4 className="text-xs font-semibold tracking-widest text-slate-200 uppercase font-mono">
                      Aspect Coordinates Network Registry
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed font-sans">
                      These core geometric lines computed between your birth coordinates represent pathways of tension (Squares, Oppositions) or fluid synthesis (Trines, Sextiles). Utilize the interactive transit wheel above to see these paths shift dynamically in real-time.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-[10px] font-mono">
                      {calculations.natalAspects.slice(0, 10).map((asp, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-black/40 p-3 rounded-xl border border-white/5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-purple-300">{asp.planet1}</span>
                            <ChevronRight className="w-3 h-3 text-slate-600" />
                            <span className="text-purple-300">{asp.planet2}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-slate-500 uppercase text-[9px] font-semibold">{asp.type}</span>
                            <span className="text-amber-400 bg-amber-950/25 px-1.5 py-0.5 rounded border border-amber-500/20">Orb {asp.orb}°</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 4. SPIRITUAL BLUEPRINT SCROLL */}
              {activeTab === "scroll" && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {reading.actionableImplications.map((practice) => (
                      <div
                        key={practice.practiceName}
                        className="glass-panel rounded-2xl p-6 space-y-4 relative overflow-hidden hover:border-purple-500/20 transition-all"
                      >
                        <div className="absolute -right-6 -top-6 w-24 h-24 bg-purple-500/5 rounded-full blur-xl pointer-events-none" />

                        <div className="space-y-1">
                          <span className="text-[9px] uppercase tracking-wider text-purple-400 font-mono font-semibold">COSMIC MEDITATION ENERGETIC RITUAL</span>
                          <h4 className="text-lg font-light text-slate-100 font-sans">
                            {practice.practiceName}
                          </h4>
                        </div>

                        <div className="text-xs text-purple-300 font-mono bg-purple-950/20 border border-purple-505/20 p-3 rounded-xl leading-relaxed">
                          <strong>Vibrational Objective:</strong> {practice.objective}
                        </div>

                        <div className="space-y-2 pt-2">
                          <span className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold block">INTEGRATION STEPS:</span>
                          <ol className="space-y-2.5 list-decimal list-inside text-xs text-slate-300 leading-relaxed font-sans">
                            {practice.steps.map((step, sIdx) => (
                              <li key={sIdx} className="marker:text-purple-400">
                                <span className="pl-1 text-slate-300">{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Poetic Soul Decree summary scroll */}
                  <div className="glass-panel rounded-2xl p-8 text-center space-y-4 mt-8 relative max-w-xl mx-auto overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-500" />
                    <Sparkles className="w-8 h-8 text-purple-400 mx-auto animate-pulse" />
                    <h4 className="text-[10px] uppercase font-mono tracking-widest text-slate-400 font-semibold">
                      Primary Incarnation Decree
                    </h4>
                    <p className="text-lg md:text-xl font-light tracking-wide bg-gradient-to-r from-cyan-300 via-indigo-200 to-purple-300 bg-clip-text text-transparent italic leading-relaxed">
                      "{reading.spiritualEvolutionStatement}"
                    </p>
                    <p className="text-[10px] text-purple-405/50 font-mono tracking-widest uppercase">
                      Integrity contract resolved
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* EMAIL TRANSMARKET GATEWAY POPUP */}
      <AnimatePresence>
        {showEmailPopup && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md" id="email_transmission_modal">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !emailLoading && setShowEmailPopup(false)}
              className="absolute inset-0 cursor-default"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md bg-[#090518] border border-purple-500/35 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(123,47,247,0.35)] p-6 z-10"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-500" />

              <div className="flex justify-between items-start mb-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-purple-300 uppercase tracking-widest font-mono flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-purple-400" /> Astral Mail Relay
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Exhausted printing options? Transmit your high-density galactic ledger to your active inbox.
                  </p>
                </div>
                {!emailLoading && (
                  <button
                    onClick={() => setShowEmailPopup(false)}
                    className="text-slate-400 hover:text-white text-lg font-mono px-2 py-0.5 rounded hover:bg-white/5 transition-all cursor-pointer"
                  >
                    ×
                  </button>
                )}
              </div>

              {!emailSuccess ? (
                <form onSubmit={handleSendEmail} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-indigo-300/80 font-mono uppercase tracking-wider block">Receiver Node Address</label>
                    <input
                      type="email"
                      value={emailAddress}
                      onChange={(e) => setEmailAddress(e.target.value)}
                      placeholder="e.g. wanderer@sirius-alignment.org"
                      disabled={emailLoading}
                      required
                      className="w-full bg-black/40 border border-purple-500/20 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-purple-500/60 placeholder-slate-600 font-mono"
                    />
                  </div>

                  {emailError && (
                    <div className="p-3 bg-rose-950/20 border border-rose-500/30 rounded-xl text-xs text-rose-300 flex items-start gap-2">
                       <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400 animate-pulse" />
                       <span>{emailError}</span>
                    </div>
                  )}

                  {emailLoading && (
                    <div className="bg-black/60 border border-purple-500/15 p-4 rounded-xl space-y-3 font-mono text-[10px]">
                      <div className="flex items-center gap-2 text-cyan-300 font-semibold uppercase tracking-widest text-[9px] animate-pulse">
                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                        Aligning planetary communications...
                      </div>
                      
                      {/* Interactive scrolling mail terminal log lines */}
                      <div className="space-y-1 text-slate-400 max-h-[120px] overflow-y-auto pl-1">
                        {emailLogs.map((log, idx) => (
                          <div
                            key={idx}
                            className={`flex items-start gap-1.5 transition-all duration-300 ${
                              idx === activeLogIndex ? "text-purple-300 scale-[1.01] font-semibold" : "opacity-35"
                            }`}
                          >
                            <span className="text-slate-600 shrink-0">&gt;</span>
                            <span>{log}</span>
                          </div>
                        ))}
                      </div>

                      {/* Moving star progress indicator line */}
                      <div className="h-1 bg-purple-950/50 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-500 rounded-full transition-all duration-300"
                          style={{ width: `${((activeLogIndex + 1) / emailLogs.length) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {!emailLoading && (
                    <button
                      type="submit"
                      className="cursor-pointer w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-[0_0_15px_rgba(123,47,247,0.2)] hover:shadow-[0_0_25px_rgba(123,47,247,0.4)] active:scale-[0.98]"
                    >
                      <Send className="w-3.5 h-3.5" /> Dispatch Metaphysical Scroll
                    </button>
                  )}
                </form>
              ) : (
                <div className="text-center py-6 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/35 flex items-center justify-center mx-auto text-emerald-400 text-lg shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                    ✓
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-slate-100 uppercase tracking-widest font-mono">Quantum Relay Success</h4>
                    <p className="text-xs text-slate-400 leading-relaxed px-2">
                      Stellar coordinate report packaged & beamed safely to atmospheric station at <strong className="text-purple-300 font-mono block mt-1">{emailAddress}</strong>. Bypassed terrestrial spam gravity wells!
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setShowEmailPopup(false);
                      setEmailSuccess(false);
                    }}
                    className="cursor-pointer px-5 py-2 border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 text-slate-300 font-semibold text-xs rounded-xl tracking-wider uppercase transition-all"
                  >
                    Done
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
