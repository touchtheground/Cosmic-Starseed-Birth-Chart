/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Search, MapPin, Loader2, Globe } from "lucide-react";

interface FreeCityAutocompleteProps {
  onSelect: (lat: number, lng: number, placeName: string) => void;
  initialValue?: string;
}

interface NominatimResult {
  place_id: number;
  licence: string;
  osm_type: string;
  osm_id: number;
  boundingbox: string[];
  lat: string;
  lon: string;
  display_name: string;
  class: string;
  type: string;
  importance: number;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    state?: string;
    country?: string;
    country_code?: string;
  };
}

export function FreeCityAutocomplete({ onSelect, initialValue = "" }: FreeCityAutocompleteProps) {
  const [query, setQuery] = useState(initialValue);
  const [predictions, setPredictions] = useState<NominatimResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync with initialValue if changed externally
  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setPredictions([]);
      setIsOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        // Query OpenStreetMap Nominatim API for cities
        // Using addressdetails=1 to format beautifully, and limiting to cities/settlements
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
            query
          )}&format=json&limit=6&addressdetails=1&featuretype=settlement`,
          {
            headers: {
              // Standard Nominatim policy: Provide a clear User-Agent identifying the app
              "User-Agent": "CelestialBlueprintApp/1.0 (contact: Peter.B.Holt@gmail.com; AI-Studio-Build)",
            },
          }
        );

        if (!response.ok) throw new Error("Network response was not ok");
        const data: NominatimResult[] = await response.json();
        
        setPredictions(data);
        setIsOpen(data.length > 0);
      } catch (error) {
        console.error("Nominatim fetch error:", error);
        setPredictions([]);
      } finally {
        setIsSearching(false);
      }
    }, 450); // Slightly larger debounce to respect OSM rate limits

    return () => clearTimeout(timer);
  }, [query]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectPrediction = (result: NominatimResult) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    
    // Create a neat visual label (e.g. "Chicago, Illinois, US" or "Paris, France")
    const addr = result.address;
    let label = result.display_name;
    
    if (addr) {
      const city = addr.city || addr.town || addr.village;
      const state = addr.state;
      const country = addr.country;
      if (city && country) {
        label = state ? `${city}, ${state}, ${country}` : `${city}, ${country}`;
      }
    }

    setQuery(label);
    setIsOpen(false);
    onSelect(lat, lng, label);
  };

  return (
    <div className="relative w-full text-left" ref={dropdownRef} id="free_city_autocomplete_root">
      <div className="relative flex items-center">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (query.trim().length >= 2 && predictions.length > 0) {
              setIsOpen(true);
            }
          }}
          placeholder="Type to search any city (e.g., Cairo, Tokyo)..."
          className="w-full bg-black/40 border border-white/10 rounded-lg pl-10 pr-10 py-3 text-slate-200 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/50 text-sm transition-all"
        />
        <div className="absolute left-3.5 text-purple-400/80 pointer-events-none">
          <Globe className="w-4 h-4 animate-pulse" />
        </div>
        {isSearching && (
          <div className="absolute right-3.5 text-purple-400">
            <Loader2 className="w-4 h-4 animate-spin" />
          </div>
        )}
      </div>

      {isOpen && predictions.length > 0 && (
        <div 
          className="absolute z-50 w-full mt-1.5 bg-[#0b0816] border border-purple-500/20 rounded-lg shadow-2xl max-h-60 overflow-y-auto divide-y divide-purple-950/40 scrollbar-thin scrollbar-thumb-purple-900/40"
          id="free_predictions_list"
        >
          {predictions.map((pred) => {
            // Shorten the address description nicely for scannability
            let desc = pred.display_name;
            const parts = desc.split(", ");
            if (parts.length > 3) {
              desc = `${parts[0]}, ${parts[1]}, ${parts[parts.length - 1]}`;
            }

            return (
              <button
                key={pred.place_id}
                type="button"
                onClick={() => handleSelectPrediction(pred)}
                className="w-full text-left px-4 py-3 hover:bg-purple-950/30 text-slate-300 hover:text-white transition-all text-xs flex items-start gap-2.5 cursor-pointer font-sans"
              >
                <MapPin className="w-3.5 h-3.5 text-purple-400 mt-0.5 shrink-0" />
                <div className="truncate">
                  <p className="font-medium text-slate-200">{parts[0]}</p>
                  <p className="text-[10px] text-slate-400 truncate mt-0.5">{desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
