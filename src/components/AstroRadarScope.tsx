/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { Compass, Stars, Navigation, Globe2, Loader2 } from "lucide-react";
import { motion } from "motion/react";

interface AstroRadarScopeProps {
  lat: number;
  lng: number;
  placeName: string;
}

export function AstroRadarScope({ lat, lng, placeName }: AstroRadarScopeProps) {
  // Compute celestial values from coordinates for theme flavor
  const isNorthernHemisphere = lat >= 0;
  const isEasternHemisphere = lng >= 0;
  
  // Fake some astro resonance metrics for the cool factor
  const stellarLattitudeAligment = Math.abs(lat).toFixed(2);
  const stellarLongitudeAligment = Math.abs(lng).toFixed(2);
  const draconicAngle = ((lat + 90) % 360).toFixed(1);
  const galacticHorizonAngle = ((lng + 180) % 360).toFixed(1);

  // Determine cosmic alignments
  let alignmentCore = "Pleiades Linkage";
  if (Math.abs(lat) < 15) alignmentCore = "Orion Belt Meridian";
  else if (Math.abs(lat) > 45) alignmentCore = "Ursa Major Polaris Axis";
  else if (lng > 100) alignmentCore = "Sirius Horizon Resonance";
  else if (lng < -100) alignmentCore = "Andromeda Portal Alignment";

  return (
    <div className="space-y-4 mt-3" id="astro_radar_scope_container">
      {/* Scope Metadata Output */}
      <div className="flex items-center justify-between text-[11px] font-mono text-purple-300 bg-purple-950/20 border border-purple-500/10 px-3 py-2 rounded-lg">
        <span className="flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-purple-400 animate-spin-slow" />
          <span className="truncate max-w-[150px]">{placeName}</span>
        </span>
        <span className="text-purple-400 font-semibold text-[10px] shrink-0">
          {stellarLattitudeAligment}°{isNorthernHemisphere ? "N" : "S"} , {stellarLongitudeAligment}°{isEasternHemisphere ? "E" : "W"}
        </span>
      </div>

      {/* Astro Radar Visualizer */}
      <div className="w-full h-56 rounded-xl bg-[#090614] border border-purple-500/20 relative overflow-hidden flex items-center justify-center group shadow-2xl">
        {/* Background Starry Mesh */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-950/20 via-black/90 to-black pointer-events-none" />
        
        {/* Radar Circular Grid Lines */}
        <div className="absolute w-44 h-44 rounded-full border border-purple-500/5 animate-pulse" />
        <div className="absolute w-32 h-32 rounded-full border border-purple-500/10" />
        <div className="absolute w-20 h-20 rounded-full border border-purple-500/15" />
        <div className="absolute w-8 h-8 rounded-full border border-purple-500/20 border-dashed" />

        {/* Equatorial Axis and Crosshairs */}
        <div className="absolute h-48 w-[1px] bg-purple-900/15" />
        <div className="absolute w-48 h-[1px] bg-purple-900/15" />

        {/* Diagonal Astrolabe Degree Ticks */}
        <div className="absolute inset-x-0 h-48 flex justify-center items-center pointer-events-none">
          <div className="w-48 h-[1px] bg-purple-950/20 rotate-45" />
          <div className="w-48 h-[1px] bg-purple-950/20 -rotate-45" />
        </div>

        {/* Rotating Radar Range Sweep line */}
        <motion.div 
          className="absolute w-24 h-24 origin-bottom-right bottom-[50%] right-[38%] bg-gradient-to-tr from-transparent via-purple-500/5 to-purple-500/25 border-r border-purple-400/35 rounded-tl-full pointer-events-none"
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 6, ease: "linear" }}
        />

        {/* Dynamic Coordinate Target Pin (Calculated visually inside the radar grid bounds) */}
        {/* Latitude maps from -90 to +90 to -20px to +20px from center */}
        {/* Longitude maps from -180 to +180 to -20px to +20px from center */}
        {(() => {
          const offsetX = (lng / 180) * 60;
          const offsetY = -(lat / 90) * 60; // invert latitude so North is UP

          return (
            <motion.div
              className="absolute z-10"
              animate={{ x: offsetX, y: offsetY }}
              transition={{ type: "spring", stiffness: 80, damping: 15 }}
            >
              {/* Outer pulsing ping */}
              <div className="absolute -left-2 -top-2 w-5.5 h-5.5 rounded-full bg-cyan-400/20 border border-cyan-400/40 animate-ping" />
              {/* Core Star Core target point */}
              <div className="w-1.5 h-1.5 rounded-full bg-cyan-300" />
              {/* Coordinates label overlay */}
              <div className="absolute left-3 -top-2.5 bg-black/85 border border-cyan-500/30 text-[8px] text-cyan-300 font-mono px-1.5 py-0.5 rounded whitespace-nowrap pointer-events-none">
                LOC: {lat.toFixed(1)}, {lng.toFixed(1)}
              </div>
            </motion.div>
          );
        })()}

        {/* Corner labels for Galactic Spheres */}
        <div className="absolute top-2.5 left-3 text-[8px] font-mono text-slate-500">
          GALACTIC PLANE_01
        </div>
        <div className="absolute top-2.5 right-3 text-[8px] font-mono text-slate-500 text-right">
          EPOCH_J2026.4
        </div>
        <div className="absolute bottom-2.5 left-3 text-[8px] font-mono text-slate-500 flex items-center gap-1">
          <Globe2 className="w-2.5 h-2.5 text-purple-500" />
          <span>{alignmentCore.toUpperCase()}</span>
        </div>
        <div className="absolute bottom-2.5 right-3 text-[8px] font-mono text-purple-400 font-semibold bg-purple-950/40 border border-purple-500/20 px-1.5 py-0.5 rounded">
          KEYLESS SECURE
        </div>

        {/* Constellation Stars Backdrop Decoration */}
        <div className="absolute top-8 left-12 w-1 h-1 rounded-full bg-white/40 animate-pulse" />
        <div className="absolute top-16 right-16 w-0.5 h-0.5 rounded-full bg-white/20" />
        <div className="absolute bottom-12 left-24 w-1.5 h-1.5 rounded-full bg-purple-400/30 animate-pulse" />
        <div className="absolute bottom-20 right-8 w-1 h-1 rounded-full bg-white/60 animate-ping [animation-duration:3s]" />
      </div>

      {/* Astro Metadata Readout Details */}
      <div className="grid grid-cols-2 gap-2 text-[9px] font-mono text-slate-400">
        <div className="bg-black/30 border border-white/5 p-2 rounded-lg">
          <span className="block text-[8px] text-slate-500 uppercase">Celestial Ascension</span>
          <span className="text-slate-200">{draconicAngle}° Ascension</span>
        </div>
        <div className="bg-black/30 border border-white/5 p-2 rounded-lg">
          <span className="block text-[8px] text-slate-500 uppercase">Galactic Horizon</span>
          <span className="text-slate-200">{galacticHorizonAngle}° Azimuth</span>
        </div>
      </div>
    </div>
  );
}
