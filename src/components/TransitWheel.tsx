/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import {
  ZODIAC_SIGNS,
  PlanetPosition,
  ChartData,
  Aspect,
  normalizeAngle,
  computeAstrologyChart,
  calculateDraconicChart,
  calculateAspects,
} from "../utils/astrology.js";
import { Star, Eye, Calendar, Clock, RotateCcw, ArrowRight, ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight, Filter, Info, Play, Pause } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TransitWheelProps {
  natalChart: ChartData;
  draconicChart: ChartData;
  initialTransitChart: ChartData;
  coordinates: { latitude: number; longitude: number };
}

interface HoveredElement {
  type: "planet" | "sign" | "star" | "aspect";
  name: string;
  chartType?: "Tropical" | "Draconic" | "Transit";
  sign?: string;
  degree?: string;
  details?: string;
  x: number;
  y: number;
}

const PLANET_GLYPHS: Record<string, string> = {
  Sun: "☉",
  Moon: "☽",
  Mercury: "☿",
  Venus: "♀",
  Mars: "♂",
  Jupiter: "♃",
  Saturn: "♄",
  Uranus: "♅",
  Neptune: "♆",
  Pluto: "♇",
};

const PLANET_COLORS: Record<string, string> = {
  Sun: "stroke-yellow-500 fill-yellow-500",
  Moon: "stroke-blue-200 fill-blue-200",
  Mercury: "stroke-cyan-400 fill-cyan-400",
  Venus: "stroke-pink-400 fill-pink-400",
  Mars: "stroke-red-500 fill-red-500",
  Jupiter: "stroke-amber-500 fill-amber-500",
  Saturn: "stroke-stone-400 fill-stone-400",
  Uranus: "stroke-teal-400 fill-teal-400",
  Neptune: "stroke-indigo-400 fill-indigo-400",
  Pluto: "stroke-purple-400 fill-purple-400",
  Ascendant: "stroke-emerald-400 fill-emerald-400",
  Midheaven: "stroke-rose-400 fill-rose-400",
  "North Node": "stroke-orange-400 fill-orange-400",
};

export default function TransitWheel({
  natalChart,
  draconicChart,
  initialTransitChart,
  coordinates,
}: TransitWheelProps) {
  // Current date for Transits time travel
  const [transitDate, setTransitDate] = useState<Date>(new Date());
  
  // Layers Visibility
  const [showTropical, setShowTropical] = useState(true);
  const [showDraconic, setShowDraconic] = useState(true);
  const [showTransitLayer, setShowTransitLayer] = useState(true);
  const [aspectFilter, setAspectFilter] = useState<string[]>(["Conjunction", "Trine", "Opposition", "Square"]);

  // Hover states
  const [hovered, setHovered] = useState<HoveredElement | null>(null);

  // Recalculating transit chart on the fly!
  const transitChart = useMemo(() => {
    return computeAstrologyChart(transitDate, coordinates.latitude, coordinates.longitude);
  }, [transitDate, coordinates]);

  // Recalculate transit aspects (Natal Tropical vs Current Transit)
  const dynamicTransitAspects = useMemo(() => {
    return calculateAspects(natalChart.planets, transitChart.planets);
  }, [natalChart, transitChart]);

  // Unified Coordinates Transformer
  const width = 500;
  const height = 500;
  const cx = width / 2;
  const cy = height / 2;

  // Professional astrological rotation offset:
  // Ascendant is placed at 180° (exactly on the left-most horizon)
  // Therefore, rotation = 180 - AscendantDegrees.
  // We add this rotation to all coordinates so the Ascendant aligns perfectly to the left.
  const rotationOffset = 180 - natalChart.ascendant;

  const polarToCartesian = (radius: number, angleDegrees: number) => {
    const angleRad = ((angleDegrees + rotationOffset) * Math.PI) / 180.0;
    return {
      x: cx + radius * Math.cos(angleRad),
      y: cy + radius * Math.sin(angleRad),
    };
  };

  // Precomputed tracks radius
  const rZodiacOuter = 215;
  const rZodiacInner = 195;
  const rTransit = 175;
  const rDraconic = 145;
  const rTropical = 115;
  const rAspects = 90;

  // Render outer concentric rings
  const rings = [
    { r: rZodiacOuter, class: "stroke-white/20", fill: "fill-black/30" },
    { r: rZodiacInner, class: "stroke-white/10", fill: "fill-black/20" },
    { r: rTransit, class: "stroke-cyan-400/25", fill: "fill-none" },
    { r: rDraconic, class: "stroke-purple-500/25", fill: "fill-none" },
    { r: rTropical, class: "stroke-emerald-500/20", fill: "fill-none" },
    { r: rAspects, class: "stroke-white/10", fill: "fill-black/40" },
  ];

  // Leap transits timeline
  const changeTransitTime = (unit: "hour" | "day" | "month" | "year", amount: number) => {
    setTransitDate((prev) => {
      const next = new Date(prev.getTime());
      if (unit === "hour") next.setHours(next.getHours() + amount);
      if (unit === "day") next.setDate(next.getDate() + amount);
      if (unit === "month") next.setMonth(next.getMonth() + amount);
      if (unit === "year") next.setFullYear(next.getFullYear() + amount);
      return next;
    });
  };

  const resetTransitTime = () => {
    setTransitDate(new Date());
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-center glass-panel rounded-3xl p-6 lg:p-8 shadow-2xl relative overflow-hidden" id="transit_chart_visual_portal">
      {/* Absolute nebula overlay for depth inside the chart panel space */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
      
      {/* Astrological Chart Visual */}
      <div className="relative">
        {/* Overlay Hover card */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="absolute pointer-events-none z-10 bg-slate-950/95 border border-indigo-500/30 p-4 rounded-xl shadow-xl backdrop-blur-md text-xs text-slate-200 max-w-xs"
              style={{
                left: hovered.x > 300 ? hovered.x - 220 : hovered.x + 20,
                top: hovered.y > 300 ? hovered.y - 120 : hovered.y + 20,
              }}
            >
              <div className="flex items-center gap-2 border-b border-slate-800 pb-1.5 mb-1.5">
                <div className={`w-2 h-2 rounded-full ${hovered.chartType === "Draconic" ? "bg-purple-400" : hovered.chartType === "Transit" ? "bg-cyan-400" : "bg-emerald-400"}`} />
                <span className="font-semibold tracking-wide text-slate-100 uppercase text-[10px]">{hovered.name}</span>
                {hovered.chartType && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 ml-auto font-mono">
                    {hovered.chartType}
                  </span>
                )}
              </div>
              {hovered.sign && <p className="font-mono text-slate-300 font-medium">Placement: <span className="text-indigo-300 font-sans">{hovered.sign} ({hovered.degree})</span></p>}
              {hovered.details && <p className="text-[11px] text-slate-400 mt-1 line-clamp-4 leading-relaxed">{hovered.details}</p>}
            </motion.div>
          )}
        </AnimatePresence>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full max-w-[440px] md:max-w-[480px] h-auto drop-shadow-[0_0_20px_rgba(99,102,241,0.1)] relative"
          id="celestial_svg_wheel"
        >
          {/* Static Concentric Circles */}
          {rings.map((r, idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={r.r}
              className={`${r.class} ${r.fill}`}
              strokeWidth="1"
            />
          ))}

          {/* Zodiac Dividers and Glyph Texts */}
          {ZODIAC_SIGNS.map((sign, idx) => {
            const startAngle = idx * 30;
            const endAngle = startAngle + 30;
            const midAngle = startAngle + 15;

            // Dividing line path coordinates
            const innerPt = polarToCartesian(rAspects, startAngle);
            const outerPt = polarToCartesian(rZodiacOuter, startAngle);

            // Label coordinates
            const labelPt = polarToCartesian((rZodiacOuter + rZodiacInner) / 2, midAngle);

            return (
              <g key={sign.name} className="group/sign">
                {/* Boundary line */}
                <line
                  x1={innerPt.x}
                  y1={innerPt.y}
                  x2={outerPt.x}
                  y2={outerPt.y}
                  className="stroke-slate-800/60"
                  strokeWidth="1.5"
                />

                {/* Hoverable wedge segment */}
                <path
                  d={`
                    M ${polarToCartesian(rAspects, startAngle).x} ${polarToCartesian(rAspects, startAngle).y}
                    L ${polarToCartesian(rZodiacOuter, startAngle).x} ${polarToCartesian(rZodiacOuter, startAngle).y}
                    A ${rZodiacOuter} ${rZodiacOuter} 0 0 1 ${polarToCartesian(rZodiacOuter, endAngle).x} ${polarToCartesian(rZodiacOuter, endAngle).y}
                    L ${polarToCartesian(rAspects, endAngle).x} ${polarToCartesian(rAspects, endAngle).y}
                    A ${rAspects} ${rAspects} 0 0 0 ${polarToCartesian(rAspects, startAngle).x} ${polarToCartesian(rAspects, startAngle).y}
                    Z
                  `}
                  className="fill-cyan-500/0 hover:fill-indigo-500/5 cursor-pointer transition-colors"
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setHovered({
                      type: "sign",
                      name: sign.name,
                      details: `The celestial sector of ${sign.name} (${sign.symbol}). Modality domain from ${startAngle}° to ${endAngle}°. Houses archetypes: key stellar gateways here route ${sign.name === "Leo" ? "Royal Sun Starseeds" : sign.name === "Cancer" ? "Sirian Guardians" : sign.name === "Taurus" ? "Pleiadian Empaths" : "cosmic light integration"}.`,
                      x: e.nativeEvent.offsetX,
                      y: e.nativeEvent.offsetY,
                    });
                  }}
                  onMouseLeave={() => setHovered(null)}
                />

                {/* Sign Glyph Text */}
                <text
                  x={labelPt.x}
                  y={labelPt.y + 4}
                  textAnchor="middle"
                  className="fill-slate-400 font-sans text-xs font-semibold select-none group-hover/sign:fill-indigo-300 transition-colors cursor-pointer"
                  onMouseEnter={(e) => {
                    setHovered({
                      type: "sign",
                      name: sign.name,
                      details: `Sign gateway: ${sign.symbol} ${sign.name}. Coordinates sector: ${startAngle}° - ${endAngle}°.`,
                      x: e.nativeEvent.offsetX,
                      y: e.nativeEvent.offsetY,
                    });
                  }}
                  onMouseLeave={() => setHovered(null)}
                >
                  {sign.symbol}
                </text>
              </g>
            );
          })}

          {/* Aspect Lines (Traditional-Transit aspect layers) */}
          <g>
            {dynamicTransitAspects
              .filter((asp) => aspectFilter.includes(asp.type))
              .map((asp, idx) => {
                const planetNatal = natalChart.planets.find((p) => p.name === asp.planet1);
                const planetTransit = transitChart.planets.find((p) => p.name === asp.planet2);

                if (!planetNatal || !planetTransit) return null;

                const p1Cart = polarToCartesian(rAspects - 1, planetNatal.longitude);
                const p2Cart = polarToCartesian(rAspects - 1, planetTransit.longitude);

                // Distinct colors per Aspect type
                const aspectStroke: Record<string, string> = {
                  Conjunction: "stroke-yellow-400/50",
                  Opposition: "stroke-rose-500/70",
                  Trine: "stroke-emerald-400/60",
                  Square: "stroke-red-500/70",
                  Sextile: "stroke-sky-400/50",
                };

                return (
                  <path
                    key={idx}
                    d={`M ${p1Cart.x} ${p1Cart.y} L ${p2Cart.x} ${p2Cart.y}`}
                    className={`${aspectStroke[asp.type] || "stroke-white/10"} hover:stroke-white/100 transition-colors`}
                    strokeWidth="1.5"
                    strokeDasharray={asp.type === "Sextile" || asp.type === "Trine" ? "4,4" : undefined}
                    onMouseEnter={(e) => {
                      setHovered({
                        type: "aspect",
                        name: `${asp.type} Aspect`,
                        details: `Transit influence: Current ${asp.planet2} aspects Natal ${asp.planet1} via a ${asp.type} alignment (Orb: ${asp.orb}°). This shifts physical centers and activates star portals.`,
                        x: e.nativeEvent.offsetX,
                        y: e.nativeEvent.offsetY,
                      });
                    }}
                    onMouseLeave={() => setHovered(null)}
                  />
                );
              })}
          </g>

          {/* 1. LAYER TROPICAL NATAL PLANETS */}
          {showTropical && (
            <g id="tropical_planets_group">
              {natalChart.planets.map((p) => {
                const pt = polarToCartesian(rTropical, p.longitude);
                const glyph = PLANET_GLYPHS[p.name] || p.name[0];
                const colorClass = PLANET_COLORS[p.name] || "stroke-indigo-400 fill-indigo-400";

                return (
                  <g key={`natal-${p.name}`} className="cursor-pointer group/planet">
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="11"
                      className="fill-slate-950 stroke-emerald-500/50 hover:stroke-emerald-400 transition-colors"
                      strokeWidth="1.5"
                      onMouseEnter={(e) => {
                        setHovered({
                          type: "planet",
                          name: `Natal ${p.name}`,
                          chartType: "Tropical",
                          sign: p.sign,
                          degree: `${p.degreeInSign}° ${p.minuteInSign}'`,
                          details: `In the Tropical chart, your Natal ${p.name} lies beautifully in ${p.sign}. This dictates your active linear character alignment, ego interface, and physical grounding parameters.`,
                          x: e.nativeEvent.offsetX,
                          y: e.nativeEvent.offsetY,
                        });
                      }}
                      onMouseLeave={() => setHovered(null)}
                    />
                    <text
                      x={pt.x}
                      y={pt.y + 4}
                      textAnchor="middle"
                      className="fill-emerald-400 font-sans text-[10px] select-none"
                    >
                      {glyph}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* 2. LAYER DRACONIC NATAL PLANETS */}
          {showDraconic && (
            <g id="draconic_planets_group">
              {draconicChart.planets.map((p) => {
                const pt = polarToCartesian(rDraconic, p.longitude);
                const glyph = PLANET_GLYPHS[p.name] || p.name[0];

                return (
                  <g key={`draconic-${p.name}`} className="cursor-pointer">
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="11"
                      className="fill-slate-950 stroke-purple-500/50 hover:stroke-purple-400 transition-colors"
                      strokeWidth="1.5"
                      onMouseEnter={(e) => {
                        setHovered({
                          type: "planet",
                          name: `Draconic ${p.name}`,
                          chartType: "Draconic",
                          sign: p.sign,
                          degree: `${p.degreeInSign}° ${p.minuteInSign}'`,
                          details: `Draconic (Soul Plan) ${p.name} resides in ${p.sign}. Shifted relative to your North Node, this represents your higher galactic self, inner spirit lineage, and past-life cellular contract.`,
                          x: e.nativeEvent.offsetX,
                          y: e.nativeEvent.offsetY,
                        });
                      }}
                      onMouseLeave={() => setHovered(null)}
                    />
                    <text
                      x={pt.x}
                      y={pt.y + 4}
                      textAnchor="middle"
                      className="fill-purple-400 font-sans text-[10px] select-none"
                    >
                      {glyph}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* 3. LAYER CURRENT TRANSITS */}
          {showTransitLayer && (
            <g id="transit_planets_group">
              {transitChart.planets.map((p) => {
                const pt = polarToCartesian(rTransit, p.longitude);
                const glyph = PLANET_GLYPHS[p.name] || p.name[0];

                return (
                  <g key={`transit-${p.name}`} className="cursor-pointer">
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="11"
                      className="fill-slate-950 stroke-cyan-500/50 hover:stroke-cyan-400 transition-colors"
                      strokeWidth="1.5"
                      onMouseEnter={(e) => {
                        setHovered({
                          type: "planet",
                          name: `Transit ${p.name}`,
                          chartType: "Transit",
                          sign: p.sign,
                          degree: `${p.degreeInSign}° ${p.minuteInSign}'`,
                          details: `Current transit positions of ${p.name} in ${p.sign}. Time-shifting updates this position, allowing you to trace real-time activations across your natal portals.`,
                          x: e.nativeEvent.offsetX,
                          y: e.nativeEvent.offsetY,
                        });
                      }}
                      onMouseLeave={() => setHovered(null)}
                    />
                    <text
                      x={pt.x}
                      y={pt.y + 4}
                      textAnchor="middle"
                      className="fill-cyan-400 font-sans text-[10px] select-none"
                    >
                      {glyph}
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {/* Ascendant, Midheaven, Node Markers */}
          <g>
            {/* Horizon Horizon Axis for Ascendant (Left horizontal axis) */}
            <line
              x1={polarToCartesian(rAspects - 10, 180).x}
              y1={polarToCartesian(rAspects - 10, 180).y}
              x2={polarToCartesian(rZodiacOuter + 10, 180).x}
              y2={polarToCartesian(rZodiacOuter + 10, 180).y}
              className="stroke-emerald-400"
              strokeWidth="2"
              onMouseEnter={(e) => {
                setHovered({
                  type: "star",
                  name: "Ascendant (ASC)",
                  details: `Your Ascendant is configured on the left horizon axis at ${natalChart.formattedAngles.ascendant}. This is the dimensional filter through which your consciousness integrates.`,
                  x: e.nativeEvent.offsetX,
                  y: e.nativeEvent.offsetY,
                });
              }}
              onMouseLeave={() => setHovered(null)}
            />
            {/* Midheaven Axis */}
            <line
              x1={polarToCartesian(rAspects - 10, natalChart.midheaven + rotationOffset).x}
              y1={polarToCartesian(rAspects - 10, natalChart.midheaven + rotationOffset).y}
              x2={polarToCartesian(rZodiacOuter + 10, natalChart.midheaven + rotationOffset).x}
              y2={polarToCartesian(rZodiacOuter + 10, natalChart.midheaven + rotationOffset).y}
              className="stroke-rose-500/80"
              strokeWidth="2"
              strokeDasharray="3,3"
              onMouseEnter={(e) => {
                setHovered({
                  type: "star",
                  name: "Midheaven (MC)",
                  details: `Your Midheaven (MC) coordinate of purpose is calculated at ${natalChart.formattedAngles.midheaven}. Outlines direct high-tier mission outputs.`,
                  x: e.nativeEvent.offsetX,
                  y: e.nativeEvent.offsetY,
                });
              }}
              onMouseLeave={() => setHovered(null)}
            />
          </g>

          {/* Center core decoration */}
          <circle
            cx={cx}
            cy={cy}
            r="15"
            className="fill-slate-950 stroke-indigo-500/20"
            strokeWidth="1"
          />
          <Star className="w-4 h-4 text-purple-400/40 absolute" style={{ top: "calc(50% - 8px)", left: "calc(50% - 8px)" }} />
        </svg>
      </div>

      {/* Settings Panel & Time Travel Controls */}
      <div className="flex-1 w-full space-y-6 relative z-10">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-purple-400 font-semibold font-mono glow-cyan">
            Interactive Portal
          </span>
          <h3 className="text-xl font-light tracking-wide text-white font-sans mt-0.5">
            CONCENTRIC CHART MODALITIES
          </h3>
          <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
            This engine overlays three interdimensional charts in concentric tracks. Expand perspectives, trace geometric aspect cords, and alter timeline values.
          </p>
        </div>

        {/* Legend / Layor Filters */}
        <div className="bg-white/5 border border-white/5 rounded-2xl p-4.5 space-y-4">
          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400 uppercase tracking-widest pb-2 border-b border-white/5">
            <span className="flex items-center gap-1.5"><Filter className="w-3.5 h-3.5 text-purple-400" /> Chart Tracks</span>
            <span className="text-[9px] text-slate-500 normal-case font-mono">Select to toggle overlays</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Tropical */}
            <label className="flex items-center gap-3 bg-black/30 border border-emerald-500/20 rounded-xl p-2.5 cursor-pointer hover:bg-emerald-950/10 transition-colors">
              <input
                type="checkbox"
                checked={showTropical}
                onChange={(e) => setShowTropical(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-slate-950"
              />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-emerald-400">Tropical Natal</span>
                <span className="text-[9px] text-slate-500 font-mono">Inner Track (Ego)</span>
              </div>
            </label>

            {/* Draconic */}
            <label className="flex items-center gap-3 bg-black/30 border border-purple-500/20 rounded-xl p-2.5 cursor-pointer hover:bg-purple-950/10 transition-colors">
              <input
                type="checkbox"
                checked={showDraconic}
                onChange={(e) => setShowDraconic(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900 text-purple-500 focus:ring-purple-500 focus:ring-offset-slate-950"
              />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-purple-400">Draconic Natal</span>
                <span className="text-[9px] text-slate-500 font-mono">Middle Track (Soul)</span>
              </div>
            </label>

            {/* Transits */}
            <label className="flex items-center gap-3 bg-black/30 border border-cyan-500/20 rounded-xl p-2.5 cursor-pointer hover:bg-cyan-950/10 transition-colors">
              <input
                type="checkbox"
                checked={showTransitLayer}
                onChange={(e) => setShowTransitLayer(e.target.checked)}
                className="rounded border-slate-700 bg-slate-900 text-cyan-500 focus:ring-cyan-500 focus:ring-offset-slate-950"
              />
              <div className="flex flex-col">
                <span className="text-xs font-semibold text-cyan-400">Cosmic Transits</span>
                <span className="text-[9px] text-slate-400 font-mono">Outer Track (Time)</span>
              </div>
            </label>
          </div>
        </div>

        {/* Transit Timeline / Time Travel Portal */}
        <div className="bg-white/5 border border-white/5 rounded-2xl p-4.5 space-y-4" id="time_travel_controls_panel">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-400" /> Transit Timeline Leap
            </span>
            <div className="flex items-center gap-1.5 font-mono text-[10px] text-cyan-400 glow-cyan bg-cyan-950/20 px-2.5 py-1 rounded-md border border-cyan-500/30">
              <Clock className="w-3.5 h-3.5" />
              <span>{transitDate.toLocaleDateString()} {transitDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
            </div>
          </div>

          {/* Leap Controls Grid */}
          <div className="space-y-3">
            {/* Fast jumps */}
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={() => changeTransitTime("year", -1)}
                className="cursor-pointer bg-black/40 border border-white/5 hover:border-purple-500/40 hover:bg-purple-950/10 px-2.5 py-2 rounded-xl text-[10px] font-mono font-semibold text-slate-300 transition-all flex flex-col items-center justify-center gap-1 group active:scale-95"
              >
                <ChevronsLeft className="w-4 h-4 text-slate-500 group-hover:text-purple-400" />
                -1 Year
              </button>
              <button
                onClick={() => changeTransitTime("month", -1)}
                className="cursor-pointer bg-black/40 border border-white/5 hover:border-purple-500/40 hover:bg-purple-950/10 px-2.5 py-2 rounded-xl text-[10px] font-mono font-semibold text-slate-300 transition-all flex flex-col items-center justify-center gap-1 group active:scale-95"
              >
                <ChevronLeft className="w-4 h-4 text-slate-500 group-hover:text-purple-400" />
                -1 Month
              </button>
              <button
                onClick={() => changeTransitTime("day", -1)}
                className="cursor-pointer bg-black/40 border border-white/5 hover:border-purple-500/40 hover:bg-purple-950/10 px-2.5 py-2 rounded-xl text-[10px] font-mono font-semibold text-slate-300 transition-all flex flex-col items-center justify-center gap-1 group active:scale-95"
              >
                <ChevronLeft className="w-3.5 h-3.5 text-slate-500 group-hover:text-purple-400" />
                -1 Day
              </button>
              <button
                onClick={() => changeTransitTime("hour", -1)}
                className="cursor-pointer bg-black/40 border border-white/5 hover:border-purple-500/40 hover:bg-purple-950/10 px-2.5 py-2 rounded-xl text-[10px] font-mono font-semibold text-slate-300 transition-all flex flex-col items-center justify-center gap-1 group active:scale-95"
              >
                <ChevronLeft className="w-3.5 h-3.5 text-slate-500 group-hover:text-purple-400" />
                -1 Hour
              </button>
            </div>

            {/* Positive jumps */}
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={() => changeTransitTime("hour", 1)}
                className="cursor-pointer bg-black/40 border border-white/5 hover:border-purple-500/40 hover:bg-purple-950/10 px-2.5 py-2 rounded-xl text-[10px] font-mono font-semibold text-slate-300 transition-all flex flex-col items-center justify-center gap-1 group active:scale-95"
              >
                <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-purple-400" />
                +1 Hour
              </button>
              <button
                onClick={() => changeTransitTime("day", 1)}
                className="cursor-pointer bg-black/40 border border-white/5 hover:border-purple-500/40 hover:bg-purple-950/10 px-2.5 py-2 rounded-xl text-[10px] font-mono font-semibold text-slate-300 transition-all flex flex-col items-center justify-center gap-1 group active:scale-95"
              >
                <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-purple-400" />
                +1 Day
              </button>
              <button
                onClick={() => changeTransitTime("month", 1)}
                className="cursor-pointer bg-black/40 border border-white/5 hover:border-purple-500/40 hover:bg-purple-950/10 px-2.5 py-2 rounded-xl text-[10px] font-mono font-semibold text-slate-300 transition-all flex flex-col items-center justify-center gap-1 group active:scale-95"
              >
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400" />
                +1 Month
              </button>
              <button
                onClick={() => changeTransitTime("year", 1)}
                className="cursor-pointer bg-black/40 border border-white/5 hover:border-purple-500/40 hover:bg-purple-950/10 px-2.5 py-2 rounded-xl text-[10px] font-mono font-semibold text-slate-300 transition-all flex flex-col items-center justify-center gap-1 group active:scale-95"
              >
                <ChevronsRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400" />
                +1 Year
              </button>
            </div>

            {/* Control Functions */}
            <div className="flex gap-3 pt-1">
              <button
                onClick={resetTransitTime}
                className="cursor-pointer flex-1 flex items-center justify-center gap-2 bg-purple-900/10 border border-purple-500/30 hover:bg-purple-800/20 text-xs text-purple-200 py-2.5 rounded-xl font-medium transition-all active:scale-98"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset (Sync Live Now)
              </button>
            </div>
          </div>
        </div>

        {/* Aspects Selector */}
        <div className="bg-white/5 border border-white/5 rounded-2xl p-4.5 space-y-3">
          <span className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold flex items-center gap-1.5 opacity-90">
            <Info className="w-3.5 h-3.5 text-purple-400 animate-pulse" /> Alignment Filter Aspect Ratio:
          </span>

          <div className="flex flex-wrap gap-2">
            {["Conjunction", "Opposition", "Trine", "Square", "Sextile"].map((aspect) => {
              const active = aspectFilter.includes(aspect);
              return (
                <button
                  key={aspect}
                  onClick={() => {
                    if (active) {
                      setAspectFilter(aspectFilter.filter((a) => a !== aspect));
                    } else {
                      setAspectFilter([...aspectFilter, aspect]);
                    }
                  }}
                  className={`cursor-pointer text-[10px] uppercase font-semibold font-mono tracking-wider px-2.5 py-1.5 rounded-lg border transition-all ${
                    active
                      ? "bg-purple-500/10 border-purple-500/50 text-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.15)]"
                      : "bg-black/30 border-white/5 text-slate-500 hover:text-slate-400"
                  }`}
                >
                  {aspect}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
