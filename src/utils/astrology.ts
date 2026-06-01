/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface PlanetPosition {
  name: string;
  longitude: number; // 0 to 360 degrees
  sign: string;
  degreeInSign: number;
  minuteInSign: number;
  formatted: string;
  isRetrograde: boolean;
}

export interface Aspect {
  planet1: string;
  planet2: string;
  type: "Conjunction" | "Opposition" | "Trine" | "Square" | "Sextile";
  angle: number;
  orb: number;
}

export interface StarseedStar {
  name: string;
  constellation: string;
  tropicalLongitude2000: number; // Approximate Longitude at J2000
  lore: string;
  lineage: string;
  energyType: string;
}

export interface StarseedAlignment {
  starName: string;
  lineage: string;
  planetName: string;
  chartType: "Tropical" | "Draconic";
  longitude: number;
  starLongitude: number;
  orb: number;
  sign: string;
  formatted: string;
}

export interface ChartData {
  planets: PlanetPosition[];
  ascendant: number;
  midheaven: number;
  nodes: {
    north: number;
    south: number;
  };
  formattedAngles: {
    ascendant: string;
    midheaven: string;
    northNode: string;
  };
}

// Fixed Star data precessed dynamically to date approximately
export const STARSEED_STARS: StarseedStar[] = [
  {
    name: "Alcyone (Pleiades)",
    constellation: "Taurus",
    tropicalLongitude2000: 59.3, // 29° Taurus 18'
    lineage: "Pleiadian",
    lore: "The Seven Sisters, radiating blue light, focus on heart-centered healing, art, unconditional love, and clean energies. Their lineage often inspires healers, artists, and diplomats.",
    energyType: "Empathic, Artistic, Venusian",
  },
  {
    name: "Sirius (Dog Star)",
    constellation: "Canis Major",
    tropicalLongitude2000: 104.08, // 14° Cancer 05'
    lineage: "Sirian",
    lore: "An advanced aquatic/ascended lineage specializing in sacred geometry, technology, crystalline gridwork, and cetacean communication. Connected to ancient Egyptian systems.",
    energyType: "Logical-Intuitive, Tech-Shamanic, Guardian",
  },
  {
    name: "Arcturus",
    constellation: "Boötes",
    tropicalLongitude2000: 204.24, // 24° Libra 14'
    lineage: "Arcturian",
    lore: "Highly evolved master healers, guides of transit states, and builders of structured light. Arcturian energy is highly logical, emotional-analyst, geometric, and protective.",
    energyType: "Mental Healing, Technology of Consciousness, Masterful",
  },
  {
    name: "Vega",
    constellation: "Lyra",
    tropicalLongitude2000: 285.32, // 15° Capricorn 19'
    lineage: "Lyran (Lyrans are the progenitors of many humanoid starseeds)",
    lore: "Lyran starseeds (often from Vega) carry original creator energy, expressing intense independence, creativity, charisma, and a natural sense of somatic or martial sovereignty.",
    energyType: "Creative, sovereign, charismatic, musical",
  },
  {
    name: "Mintaka",
    constellation: "Orion's Belt",
    tropicalLongitude2000: 82.4, // 22° Gemini 24'
    lineage: "Mintakan",
    lore: "A beautiful, water-based planet that was lost, Mintakans carry a profound longing for pristine, crystal-clear aquatic worlds and deep inner peace.",
    energyType: "Ultra-pure, aquatic, nostalgic for Home, Empathic",
  },
  {
    name: "Betelgeuse",
    constellation: "Orion",
    tropicalLongitude2000: 88.75, // 28° Gemini 45'
    lineage: "Orion",
    lore: "Orion lineages carry memories of great galactic wars. Highly analytical, research-driven, but focusing on resolving polarization and achieving light-dark integration.",
    energyType: "Analytical, Strategic, Knowledge-Seeker",
  },
  {
    name: "Alpheratz",
    constellation: "Andromeda",
    tropicalLongitude2000: 14.3, // 14° Aries 18'
    lineage: "Andromedan",
    lore: "Andromedans are freedom-loving, non-conformist, and light on their feet. Known for their shape-shifting perspectives and mastery of telepathic frequency integration.",
    energyType: "Liberating, Free-spirited, Telepathic",
  },
  {
    name: "Regulus",
    constellation: "Leo",
    tropicalLongitude2000: 149.83, // 29° Leo 50' (approx 0° Virgo currently)
    lineage: "Larian / Royal Lions",
    lore: "The heart of the Lion, embodying noble sovereignty, courage, leader destiny, and clearing path blockages.",
    energyType: "Courageous, Leader, Sovereign, Fiery",
  },
  {
    name: "Antares",
    constellation: "Scorpius",
    tropicalLongitude2000: 249.77, // 9° Sagittarius 46'
    lineage: "Antarian (Scorpio-Orion systems)",
    lore: "A red supergiant stargate, Antares represents the warrior-priest pathway, intense psychic depths, and cycles of complete death and rebirth.",
    energyType: "Psychic, Intense, Alchemical, Stargate-Keeper",
  },
  {
    name: "Aldebaran",
    constellation: "Taurus",
    tropicalLongitude2000: 69.78, // 9° Gemini 47'
    lineage: "Anunnaki / Pleiadian-Hyades Crossing",
    lore: "The eye of the Bull, symbolizing vision, divine creation, earthly power, and high-frequency manifestation.",
    energyType: "Manifestator, Integrity-focused, Magnetic",
  },
];

export const ZODIAC_SIGNS = [
  { name: "Aries", symbol: "♈", start: 0, color: "text-red-500 bg-red-950/20" },
  { name: "Taurus", symbol: "♉", start: 30, color: "text-emerald-500 bg-emerald-950/20" },
  { name: "Gemini", symbol: "♊", start: 60, color: "text-cyan-500 bg-cyan-950/20" },
  { name: "Cancer", symbol: "♋", start: 90, color: "text-blue-500 bg-blue-950/20" },
  { name: "Leo", symbol: "♌", start: 120, color: "text-amber-500 bg-amber-950/20" },
  { name: "Virgo", symbol: "♍", start: 150, color: "text-teal-400 bg-teal-950/20" },
  { name: "Libra", symbol: "♎", start: 180, color: "text-pink-400 bg-pink-950/20" },
  { name: "Scorpio", symbol: "♏", start: 210, color: "text-indigo-500 bg-indigo-950/20" },
  { name: "Sagittarius", symbol: "♐", start: 240, color: "text-purple-500 bg-purple-950/20" },
  { name: "Capricorn", symbol: "♑", start: 270, color: "text-slate-400 bg-slate-900/40" },
  { name: "Aquarius", symbol: "♒", start: 300, color: "text-blue-400 bg-blue-950/20" },
  { name: "Pisces", symbol: "♓", start: 330, color: "text-violet-400 bg-violet-950/20" },
];

/**
 * Calculates Julian Date representing the given point in time
 */
export function getJulianDate(date: Date): number {
  const time = date.getTime();
  // Epoch Julian date at 1970-01-01 is 2440587.5
  return 2440587.5 + time / 86400000;
}

/**
 * Converts longitude (0-360) into degrees, minutes inside a Zodiac sign
 */
export function getZodiacPosition(longitude: number) {
  const norm = (longitude % 360 + 360) % 360;
  const signIndex = Math.floor(norm / 30);
  const sign = ZODIAC_SIGNS[signIndex];
  const totalDegrees = norm - signIndex * 30;
  const degree = Math.floor(totalDegrees);
  const minute = Math.floor((totalDegrees - degree) * 60);
  return {
    sign: sign.name,
    symbol: sign.symbol,
    degree,
    minute,
    formatted: `${degree}° ${sign.name} ${minute.toString().padStart(2, "0")}'`,
  };
}

/**
 * Normalizes an angle to 0 - 360 degrees
 */
export function normalizeAngle(angle: number): number {
  return (angle % 360 + 360) % 360;
}

/**
 * Calculates precessed fixed star coordinates (approx 50.3 seconds of arc per year since 2000)
 */
export function getPrecessedStarLongitude(star: StarseedStar, jd: number): number {
  const dDays = jd - 2451545.0; // Days since 1 Jan 2000 12:00 UT
  const years = dDays / 365.25;
  const precessionShift = (years * 50.3) / 3600.0; // in degrees
  return normalizeAngle(star.tropicalLongitude2000 + precessionShift);
}

/**
 * Computes approximate geocentric longitude of planets.
 * Keplerian physical elements adapted for lightweight client-side computation.
 */
export function computeAstrologyChart(date: Date, latitude: number, longitude: number): ChartData {
  const jd = getJulianDate(date);
  const d = jd - 2451545.0; // Days since epoch J2000

  // 1. Earth's Orbit (Heliocentric Coordinates to compute Sun position and do Geocentric transforms)
  const Earth_M = normalizeAngle(357.529 + 0.9856003 * d) * Math.PI / 180;
  const Earth_L = normalizeAngle(280.47 + 0.9856003 * d) * Math.PI / 180;
  const Earth_e = 0.01671022 - 0.000038 * (d / 36525);
  const Earth_r = 1.00014 * (1 - Earth_e * Earth_e) / (1 + Earth_e * Math.cos(Earth_M));
  // Earth Heliocentric Angle (opposite to Sun's apparent geocentric position)
  const Earth_th = Earth_L;
  const Ex = Earth_r * Math.cos(Earth_th);
  const Ey = Earth_r * Math.sin(Earth_th);

  // 2. Planets Keplerian Data to approximate coordinates
  // Elements: semi-major axis (a), eccentricity (e), mean longitude at J2000 (L0), daily motion (n)
  const planetsData = [
    { name: "Mercury", a: 0.3871, e: 0.2056, L0: 252.25, n: 4.0923 },
    { name: "Venus", a: 0.7233, e: 0.0068, L0: 181.98, n: 1.6021 },
    { name: "Mars", a: 1.5237, e: 0.0934, L0: 355.45, n: 0.5240 },
    { name: "Jupiter", a: 5.2034, e: 0.0484, L0: 34.40, n: 0.0831 },
    { name: "Saturn", a: 9.5371, e: 0.0542, L0: 50.08, n: 0.0334 },
    { name: "Uranus", a: 19.1913, e: 0.0472, L0: 313.23, n: 0.0117 },
    { name: "Neptune", a: 30.0690, e: 0.0086, L0: 304.88, n: 0.0060 },
    { name: "Pluto", a: 39.4817, e: 0.2488, L0: 238.93, n: 0.0040 },
  ];

  const planets: PlanetPosition[] = [];

  // Apparent Sun Geocentric Position: is Earth Heliocentric Longitude + 180° plus anomaly correction
  const Sun_Anomaly = Earth_M;
  const Sun_long = normalizeAngle(normalizeAngle((Earth_L * 180 / Math.PI) + 180) + (1.915 * Math.sin(Sun_Anomaly)) + (0.02 * Math.sin(2 * Sun_Anomaly)));
  const sunPos = getZodiacPosition(Sun_long);
  planets.push({
    name: "Sun",
    longitude: Sun_long,
    sign: sunPos.sign,
    degreeInSign: sunPos.degree,
    minuteInSign: sunPos.minute,
    formatted: sunPos.formatted,
    isRetrograde: false,
  });

  // Geocentric Moon (Direct Geocentric approximation adjusted by core anomalies)
  const Moon_L = normalizeAngle(218.316 + 13.176396 * d);
  const Moon_M = normalizeAngle(134.963 + 13.064993 * d) * Math.PI / 180;
  const Moon_D = normalizeAngle(297.85 + 12.190749 * d) * Math.PI / 180; // Elongation
  const Moon_Corr = 6.289 * Math.sin(Moon_M) + 1.274 * Math.sin(2 * Moon_D - Moon_M) + 0.658 * Math.sin(2 * Moon_D);
  const Moon_long = normalizeAngle(Moon_L + Moon_Corr);
  const moonPos = getZodiacPosition(Moon_long);

  // Approximate if Moon is retrograde (Moon is never retrograde, but let's keep consistency)
  planets.push({
    name: "Moon",
    longitude: Moon_long,
    sign: moonPos.sign,
    degreeInSign: moonPos.degree,
    minuteInSign: moonPos.minute,
    formatted: moonPos.formatted,
    isRetrograde: false,
  });

  // Calculate planetary geocentric orbits
  planetsData.forEach((p) => {
    // Mean anomaly and Heliocentric Longitude
    const M = normalizeAngle(p.L0 + p.n * d) * Math.PI / 180;
    const r = p.a * (1 - p.e * p.e) / (1 + p.e * Math.cos(M));
    // Approximate heliocentric angle
    const h_long = normalizeAngle(p.L0 + p.n * d + (2 * p.e * 180 / Math.PI) * Math.sin(M));
    const h_long_rad = h_long * Math.PI / 180;

    // Heliocentric vectors
    const Px = r * Math.cos(h_long_rad);
    const Py = r * Math.sin(h_long_rad);

    // Geocentric vector (planet - Earth)
    const Gx = Px - Ex;
    const Gy = Py - Ey;

    // Apparent Geocentric tropical longitude
    const geo_long_rad = Math.atan2(Gy, Gx);
    let geo_long = normalizeAngle(geo_long_rad * 180 / Math.PI);

    // Determine retrograde motion
    // Standard estimation: if change in anomaly relative to earth suggests retrograde
    // We compute a slight differential time shift to check if longitude is decreasing
    const dDiff = 0.1; // 2.4 hours difference
    const dFuture = d + dDiff;
    const EF_M = normalizeAngle(357.529 + 0.9856003 * dFuture) * Math.PI / 180;
    const EF_r = 1.00014 * (1 - Earth_e * Earth_e) / (1 + Earth_e * Math.cos(EF_M));
    const EF_th = normalizeAngle(280.47 + 0.9856003 * dFuture) * Math.PI / 180;
    const EFx = EF_r * Math.cos(EF_th);
    const EFy = EF_r * Math.sin(EF_th);

    const PF_M = normalizeAngle(p.L0 + p.n * dFuture) * Math.PI / 180;
    const PF_r = p.a * (1 - p.e * p.e) / (1 + p.e * Math.cos(PF_M));
    const PF_h_long = normalizeAngle(p.L0 + p.n * dFuture + (2 * p.e * 180 / Math.PI) * Math.sin(PF_M)) * Math.PI / 180;
    const PFx = PF_r * Math.cos(PF_h_long);
    const PFy = PF_r * Math.sin(PF_h_long);

    const GFx = PFx - EFx;
    const GFy = PFy - EFy;
    const geo_long_f_rad = Math.atan2(GFy, GFx);
    const geo_long_f = normalizeAngle(geo_long_f_rad * 180 / Math.PI);

    let diff = geo_long_f - geo_long;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    const isRetrograde = diff < 0;

    const zPos = getZodiacPosition(geo_long);

    planets.push({
      name: p.name,
      longitude: geo_long,
      sign: zPos.sign,
      degreeInSign: zPos.degree,
      minuteInSign: zPos.minute,
      formatted: zPos.formatted,
      isRetrograde,
    });
  });

  // Mean North Node calculation
  const NorthNode_long = normalizeAngle(125.1228 - 0.0529539 * d);
  const SouthNode_long = normalizeAngle(NorthNode_long + 180);

  // Greenwich Sidereal Time in degrees
  // Epoch GST J2000 was 100.46°
  const gst = normalizeAngle(100.46061837 + 360.985647366 * d);
  const lst = normalizeAngle(gst + longitude); // Local Sidereal Time in degrees

  const latRad = latitude * Math.PI / 180;
  const lstRad = lst * Math.PI / 180;
  const eps = (23.4393 - 0.0000004 * d) * Math.PI / 180; // obliquity of ecliptic

  // Midheaven: intersection of meridian with ecliptic
  // MC = atan2(sin(lst), cos(lst) * cos(eps))
  const mcRad = Math.atan2(Math.sin(lstRad), Math.cos(lstRad) * Math.cos(eps));
  const midheaven = normalizeAngle(mcRad * 180 / Math.PI);

  // Ascendant: ASC = atan2(cos(lst), -sin(lst)*cos(eps) - tan(lat)*sin(eps))
  const ascRad = Math.atan2(Math.cos(lstRad), -Math.sin(lstRad) * Math.cos(eps) - Math.tan(latRad) * Math.sin(eps));
  const ascendant = normalizeAngle(ascRad * 180 / Math.PI);

  const ascZPos = getZodiacPosition(ascendant);
  const mcZPos = getZodiacPosition(midheaven);
  const nnZPos = getZodiacPosition(NorthNode_long);

  return {
    planets,
    ascendant,
    midheaven,
    nodes: {
      north: NorthNode_long,
      south: SouthNode_long,
    },
    formattedAngles: {
      ascendant: ascZPos.formatted,
      midheaven: mcZPos.formatted,
      northNode: nnZPos.formatted,
    },
  };
}

/**
 * Calculates Draconic coordinates from Tropical coordinates
 * Shifts everything so that the North Node is at 0° Aries.
 */
export function calculateDraconicChart(tropical: ChartData): ChartData {
  const shift = tropical.nodes.north; // Subtracting North Node longitude

  const planets: PlanetPosition[] = tropical.planets.map((p) => {
    const dracLong = normalizeAngle(p.longitude - shift);
    const zPos = getZodiacPosition(dracLong);
    return {
      ...p,
      longitude: dracLong,
      sign: zPos.sign,
      degreeInSign: zPos.degree,
      minuteInSign: zPos.minute,
      formatted: zPos.formatted,
    };
  });

  const ascendant = normalizeAngle(tropical.ascendant - shift);
  const midheaven = normalizeAngle(tropical.midheaven - shift);
  const north = 0; // Draconic North Node is by definition 0° Aries
  const south = 180; // South Node is 0° Libra

  const ascZPos = getZodiacPosition(ascendant);
  const mcZPos = getZodiacPosition(midheaven);
  const nnZPos = getZodiacPosition(0);

  return {
    planets,
    ascendant,
    midheaven,
    nodes: {
      north,
      south,
    },
    formattedAngles: {
      ascendant: ascZPos.formatted,
      midheaven: mcZPos.formatted,
      northNode: nnZPos.formatted,
    },
  };
}

/**
 * Finds aspect alignments between two planets, or between chart points
 */
export function calculateAspects(planets1: PlanetPosition[], planets2: PlanetPosition[]): Aspect[] {
  const aspects: Aspect[] = [];
  const aspectTypes: { name: "Conjunction" | "Opposition" | "Trine" | "Square" | "Sextile"; angle: number; orb: number }[] = [
    { name: "Conjunction", angle: 0, orb: 8 },
    { name: "Opposition", angle: 180, orb: 8 },
    { name: "Trine", angle: 120, orb: 8 },
    { name: "Square", angle: 90, orb: 8 },
    { name: "Sextile", angle: 60, orb: 6 },
  ];

  for (let i = 0; i < planets1.length; i++) {
    const p1 = planets1[i];
    // Avoid checking self aspects if comparing the same list
    const startIndex = planets1 === planets2 ? i + 1 : 0;
    for (let j = startIndex; j < planets2.length; j++) {
      const p2 = planets2[j];
      if (p1.name === p2.name && planets1 === planets2) continue;

      let diff = Math.abs(p1.longitude - p2.longitude);
      if (diff > 180) diff = 360 - diff;

      for (const asp of aspectTypes) {
        const aspectDiff = Math.abs(diff - asp.angle);
        if (aspectDiff <= asp.orb) {
          aspects.push({
            planet1: p1.name,
            planet2: p2.name,
            type: asp.name,
            angle: asp.angle,
            orb: parseFloat(aspectDiff.toFixed(2)),
          });
          break; // Stop evaluating other aspects for this planetary pair
        }
      }
    }
  }

  return aspects;
}

/**
 * Detect starseed lineage alignments based on conjunctions (within orb, default 2.5 degrees)
 * with tropical/draconic charts.
 */
export function detectStarseedAlignments(chart: ChartData, chartType: "Tropical" | "Draconic", date: Date): StarseedAlignment[] {
  const jd = getJulianDate(date);
  const alignments: StarseedAlignment[] = [];
  const ORB = 2.5; // Custom tight orb for galactic resonance

  STARSEED_STARS.forEach((star) => {
    const starLong = getPrecessedStarLongitude(star, jd);

    // Check planets
    chart.planets.forEach((p) => {
      let diff = Math.abs(p.longitude - starLong);
      if (diff > 180) diff = 360 - diff;

      if (diff <= ORB) {
        const zPos = getZodiacPosition(starLong);
        alignments.push({
          starName: star.name,
          lineage: star.lineage,
          planetName: p.name,
          chartType,
          longitude: p.longitude,
          starLongitude: starLong,
          orb: parseFloat(diff.toFixed(2)),
          sign: zPos.sign,
          formatted: `${p.name} conjunct ${star.name} (${zPos.degree}° ${zPos.sign} ${zPos.minute}', orb: ${diff.toFixed(2)}°)`,
        });
      }
    });

    // Check Angles (Ascendant & Midheaven)
    const angles = [
      { name: "Ascendant", long: chart.ascendant },
      { name: "Midheaven", long: chart.midheaven },
      { name: "North Node", long: chart.nodes.north },
    ];

    angles.forEach((a) => {
      let diff = Math.abs(a.long - starLong);
      if (diff > 180) diff = 360 - diff;

      if (diff <= ORB) {
        const zPos = getZodiacPosition(starLong);
        alignments.push({
          starName: star.name,
          lineage: star.lineage,
          planetName: a.name,
          chartType,
          longitude: a.long,
          starLongitude: starLong,
          orb: parseFloat(diff.toFixed(2)),
          sign: zPos.sign,
          formatted: `${a.name} conjunct ${star.name} (${zPos.degree}° ${zPos.sign} ${zPos.minute}', orb: ${diff.toFixed(2)}°)`,
        });
      }
    });
  });

  return alignments;
}
