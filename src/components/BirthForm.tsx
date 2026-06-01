/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Star, MapPin, Calendar, Clock, Compass, HelpCircle, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { FreeCityAutocomplete } from "./FreeCityAutocomplete";
import { AstroRadarScope } from "./AstroRadarScope";

interface BirthFormProps {
  onSubmit: (data: {
    birthDate: string;
    birthTime: string;
    latitude: number;
    longitude: number;
    placeName: string;
  }) => void;
  isLoading: boolean;
}

export const PRESET_CITIES = [
  { name: "New York, USA", lat: 40.7128, lng: -74.006, timezone: -5 },
  { name: "London, UK", lat: 51.5074, lng: -0.1278, timezone: 0 },
  { name: "Paris, France", lat: 48.8566, lng: 2.3522, timezone: 1 },
  { name: "Tokyo, Japan", lat: 35.6762, lng: 139.6503, timezone: 9 },
  { name: "Sydney, Australia", lat: -33.8688, lng: 151.2093, timezone: 10 },
  { name: "Cairo, Egypt", lat: 30.0444, lng: 31.2357, timezone: 2 },
  { name: "Mumbai, India", lat: 19.076, lng: 72.8777, timezone: 5.5 },
  { name: "Los Angeles, USA", lat: 34.0522, lng: -118.2437, timezone: -8 },
  { name: "São Paulo, Brazil", lat: -23.5505, lng: -46.6333, timezone: -3 },
  { name: "Johannesburg, South Africa", lat: -26.2041, lng: 28.0473, timezone: 2 },
  { name: "Toronto, Canada", lat: 43.6532, lng: -79.3832, timezone: -5 },
  { name: "Singapore", lat: 1.3521, lng: 103.8198, timezone: 8 },
  { name: "Berlin, Germany", lat: 52.52, lng: 13.405, timezone: 1 },
  { name: "Mexico City, Mexico", lat: 19.4326, lng: -99.1332, timezone: -6 },
  { name: "Reykjavik, Iceland", lat: 64.1466, lng: -21.9426, timezone: 0 },
  { name: "Auckland, New Zealand", lat: -36.8485, lng: 174.7633, timezone: 12 },
  { name: "Honolulu, Hawaii", lat: 21.3069, lng: -157.8583, timezone: -10 },
  { name: "Denpasar, Bali", lat: -8.6705, lng: 115.2126, timezone: 8 },
  { name: "Athens, Greece", lat: 37.9838, lng: 23.7275, timezone: 2 },
  { name: "Lima, Peru", lat: -12.0464, lng: -77.0428, timezone: -5 },
];

const LOADING_STEPS = [
  "Aligning geocentric vectors for epoch J2000.0...",
  "Computing Tropical Ascension coordinates...",
  "Querying Draconic lunar node intersection (Aries Node Shift)...",
  "Measuring high-frequency Precessions of Fixed Stars...",
  "Identifying alignments with Pleiades (Alcyone) and Sirius...",
  "Checking Arcturian, Lyran, and Andromedan quantum portals...",
  "Aggregating transit matrices with Current Cosmic Coordinates...",
  "Transmitting stellar coordinates to Gemini Consciousness for lineage analysis...",
  "Formulating actionable spiritual blueprints and daily practices...",
];

export default function BirthForm({ onSubmit, isLoading }: BirthFormProps) {
  const [birthDate, setBirthDate] = useState("1996-06-15");
  const [birthTime, setBirthTime] = useState("08:18");
  const [cityIndex, setCityIndex] = useState("0"); // Default to NYC
  const [customCoordinates, setCustomCoordinates] = useState(false);
  const [customLat, setCustomLat] = useState("");
  const [customLng, setCustomLng] = useState("");
  const [customCityName, setCustomCityName] = useState("");
  const [loadingStep, setLoadingStep] = useState(0);

  // Free & Keyless OpenStreetMap (Nominatim API) Geocoding states
  const [freeSearchLat, setFreeSearchLat] = useState<number>(PRESET_CITIES[0].lat);
  const [freeSearchLng, setFreeSearchLng] = useState<number>(PRESET_CITIES[0].lng);
  const [freeSearchCityName, setFreeSearchCityName] = useState(PRESET_CITIES[0].name);

  // Set default mode to free_search so users immediately have dynamic global lookups
  const [activeMode, setActiveMode] = useState<"free_search" | "presets" | "custom">("free_search");

  // Cycle loading steps
  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let lat = 0;
    let lng = 0;
    let placeName = "";

    if (activeMode === "free_search") {
      lat = freeSearchLat;
      lng = freeSearchLng;
      placeName = freeSearchCityName;
    } else if (activeMode === "custom") {
      lat = parseFloat(customLat) || 0;
      lng = parseFloat(customLng) || 0;
      placeName = customCityName.trim() || `Custom (${lat.toFixed(2)}, ${lng.toFixed(2)})`;
    } else {
      const selected = PRESET_CITIES[parseInt(cityIndex)];
      lat = selected.lat;
      lng = selected.lng;
      placeName = selected.name;
    }

    onSubmit({
      birthDate,
      birthTime,
      latitude: lat,
      longitude: lng,
      placeName,
    });
  };

  return (
    <div className="relative w-full max-w-lg mx-auto glass-panel backdrop-blur-xl rounded-2xl overflow-hidden shadow-2xl" id="birth_form_container">
      {/* Visual background effect */}
      <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-500" />
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      <AnimatePresence mode="wait">
        {!isLoading ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="p-8"
          >
            <div className="text-center mb-8">
              <div className="inline-flex p-3 bg-purple-950/20 rounded-full border border-purple-500/30 text-purple-300 mb-4 shadow-[0_0_15px_rgba(123,47,247,0.2)]">
                <Compass className="w-8 h-8 animate-spin-slow" />
              </div>
              <h2 className="text-2xl font-light tracking-wider text-slate-100 font-sans">
                ASTRAL ARCHETYPE PORTAL
              </h2>
              <p className="text-purple-300/60 text-xs uppercase tracking-widest mt-1">
                Enter your temporal and spatial coordinates of descent
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Birth Date */}
              <div className="space-y-2">
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-purple-400" /> Temporal Origin Date
                </label>
                <input
                  type="date"
                  required
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 text-sm transition-all"
                />
              </div>

              {/* Birth Time */}
              <div className="space-y-2">
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-purple-400" /> Exact Descent Time (Local)
                </label>
                <input
                  type="time"
                  required
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 text-sm transition-all"
                />
                <span className="text-[9px] text-slate-500 font-mono block tracking-tight">
                  *Orb parameters and house structures adjust dynamically.
                </span>
              </div>

              {/* Location selection */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-purple-400" /> Spatial Coordinates
                  </label>
                </div>

                {/* Segmented control for switching coordinate modes */}
                <div className="flex bg-black/40 border border-white/10 rounded-xl p-1 gap-1" id="location_selection_mode_toggle">
                  {[
                    { id: "free_search", label: "Global Lookup (Free)" },
                    { id: "presets", label: "Presets" },
                    { id: "custom", label: "Custom Codes" }
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setActiveMode(mode.id as any)}
                      className={`flex-1 py-2 rounded-lg text-[9px] font-mono tracking-wider uppercase text-center transition-all cursor-pointer ${
                        activeMode === mode.id
                          ? "bg-purple-900/40 text-purple-200 border border-purple-500/20 shadow-inner font-semibold"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                {activeMode === "free_search" && (
                  <div className="space-y-3" id="free_search_autocomplete_panel">
                    <FreeCityAutocomplete
                      onSelect={(lat, lng, name) => {
                        setFreeSearchLat(lat);
                        setFreeSearchLng(lng);
                        setFreeSearchCityName(name);
                      }}
                      initialValue={freeSearchCityName}
                    />
                    <AstroRadarScope
                      lat={freeSearchLat}
                      lng={freeSearchLng}
                      placeName={freeSearchCityName}
                    />
                  </div>
                )}

                {activeMode === "presets" && (
                  <select
                    value={cityIndex}
                    onChange={(e) => setCityIndex(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 text-sm transition-all cursor-pointer"
                  >
                    {PRESET_CITIES.map((city, idx) => (
                      <option key={city.name} value={idx} className="bg-[#0c0914] text-slate-200">
                        {city.name} ({city.lat > 0 ? `${city.lat}°N` : `${Math.abs(city.lat)}°S`},{" "}
                        {city.lng > 0 ? `${city.lng}°E` : `${Math.abs(city.lng)}°W`})
                      </option>
                    ))}
                  </select>
                )}

                {activeMode === "custom" && (
                  <div className="space-y-3 border border-white/10 bg-black/20 rounded-xl p-4">
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase tracking-widest text-slate-500 font-semibold font-mono">Location Nomenclature</label>
                      <input
                        type="text"
                        placeholder="e.g. Glastonbury, UK"
                        value={customCityName}
                        onChange={(e) => setCustomCityName(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-purple-500 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase tracking-widest text-slate-500 font-semibold font-mono">Latitude (-90 to 90)</label>
                        <input
                          type="number"
                          step="0.0001"
                          required
                          placeholder="e.g. 51.1479"
                          value={customLat}
                          onChange={(e) => setCustomLat(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-purple-500 text-xs font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase tracking-widest text-slate-500 font-semibold font-mono">Longitude (-180 to 180)</label>
                        <input
                          type="number"
                          step="0.0001"
                          required
                          placeholder="e.g. -2.7186"
                          value={customLng}
                          onChange={(e) => setCustomLng(e.target.value)}
                          className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-purple-500 text-xs font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit trigger */}
              <button
                type="submit"
                id="submit_birth_calculations_btn"
                className="w-full mt-4 cursor-pointer relative group flex items-center justify-center gap-2 bg-gradient-to-r from-purple-900/60 to-indigo-900/60 hover:from-purple-800/80 hover:to-indigo-800/80 text-white font-semibold py-3.5 px-6 rounded-xl border border-purple-500/40 transition-all shadow-[0_0_15px_rgba(168,85,247,0.25)] active:scale-[0.99] font-sans tracking-widest text-xs uppercase"
              >
                <Star className="w-4 h-4 text-amber-300 animate-pulse" />
                <span>RESOLVE GALACTIC GEOMETRY</span>
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="p-12 text-center flex flex-col items-center justify-center min-h-[450px]"
          >
            <div className="relative mb-8">
              <Loader2 className="w-16 h-16 text-indigo-400 animate-spin absolute top-0 left-0 opacity-40" />
              <div className="w-16 h-16 rounded-full border-2 border-t-purple-400 border-indigo-950 animate-spin flex items-center justify-center">
                <Star className="w-6 h-6 text-indigo-400 fill-indigo-400/20" />
              </div>
            </div>

            <h3 className="text-lg font-medium text-slate-200 font-sans tracking-wide">
              Calculating Quantum Blueprints
            </h3>

            <div className="h-10 mt-6 overflow-hidden max-w-sm px-4">
              <AnimatePresence mode="popLayout">
                <motion.p
                  key={loadingStep}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                  className="text-slate-400 text-xs font-mono tracking-wide"
                >
                  {LOADING_STEPS[loadingStep]}
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="w-full max-w-xs h-1.5 bg-slate-950 rounded-full overflow-hidden mt-8 border border-white/5">
              <motion.div
                className="h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-500 rounded-full"
                animate={{
                  width: ["10%", "30%", "65%", "95%", "100%"],
                  transition: {
                    duration: 18,
                    ease: "easeInOut",
                  },
                }}
              />
            </div>
            <p className="text-[10px] text-slate-500 font-mono mt-2 tracking-widest uppercase">
              Stellar precession adjusted
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
