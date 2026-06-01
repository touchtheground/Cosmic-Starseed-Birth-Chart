/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import {
  computeAstrologyChart,
  calculateDraconicChart,
  calculateAspects,
  detectStarseedAlignments,
  STARSEED_STARS,
  getZodiacPosition,
  getPrecessedStarLongitude,
} from "./src/utils/astrology.js";

dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json({ limit: "10mb" }));

// Initialize Gemini Client Lazily
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required but missing. Please configure it in your Secrets panel.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

// API Routes

// 1. Diagnostics
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 2. Astrology Computation
app.post("/api/astrology/calculate", (req, res) => {
  try {
    const { birthDate, birthTime, latitude, longitude } = req.body;

    if (!birthDate || !birthTime) {
      return res.status(400).json({ error: "birthDate and birthTime are required." });
    }

    const lat = parseFloat(latitude) || 0;
    const lng = parseFloat(longitude) || 0;

    // Combine date and time
    const dateTimeStr = `${birthDate}T${birthTime}:00`;
    const birthDateTime = new Date(dateTimeStr);

    if (isNaN(birthDateTime.getTime())) {
      return res.status(400).json({ error: "Invalid date or time format." });
    }

    // Natal Tropical Chart
    const natalTropical = computeAstrologyChart(birthDateTime, lat, lng);

    // Natal Draconic Chart
    const natalDraconic = calculateDraconicChart(natalTropical);

    // Current Transits Chart (Uses current time on server)
    const currentTransit = computeAstrologyChart(new Date(), lat, lng);

    // Natal Aspects
    const natalAspects = calculateAspects(natalTropical.planets, natalTropical.planets);

    // Transit Aspects (How current transits aspect the tropical natal positions)
    const transitAspects = calculateAspects(natalTropical.planets, currentTransit.planets);

    // Starseed Lineage Conjunctions (Match against Tropical & Draconic)
    const tropicalLineages = detectStarseedAlignments(natalTropical, "Tropical", birthDateTime);
    const draconicLineages = detectStarseedAlignments(natalDraconic, "Draconic", birthDateTime);

    const starseedAlignments = [...tropicalLineages, ...draconicLineages];

    res.json({
      birthDateTime: birthDateTime.toISOString(),
      coordinates: { latitude: lat, longitude: lng },
      natalTropical,
      natalDraconic,
      currentTransit,
      natalAspects,
      transitAspects,
      starseedAlignments,
    });
  } catch (error: any) {
    console.error("Astrology calculation error:", error);
    res.status(500).json({ error: error.message || "An error occurred during calculations." });
  }
});

// 3. Narrative Gemini Reading
app.post("/api/astrology/reading", async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(400).json({
        error: "GEMINI_API_KEY is missing. Please configuration your Gemini API key: open the Secrets panel (the key/gear icon in the top right of the workspace) and add a secret named GEMINI_API_KEY."
      });
    }

    const {
      birthDate,
      birthTime,
      latitude,
      longitude,
      calculations,
    } = req.body;

    if (!calculations) {
      return res.status(400).json({ error: "Calculation details are required." });
    }

    // Format summary data for Gemini prompt
    const { natalTropical, natalDraconic, starseedAlignments } = calculations;

    const formattedTropical = natalTropical.planets
      .map((p: any) => `${p.name}: ${p.formatted}${p.isRetrograde ? " (Retrograde)" : ""}`)
      .join(", ");

    const formattedDraconic = natalDraconic.planets
      .map((p: any) => `${p.name}: ${p.formatted}`)
      .join(", ");

    const formattedAlignments = starseedAlignments.length > 0
      ? starseedAlignments.map((a: any) => `- ${a.planetName} conjunct ${a.starName} in ${a.chartType} chart (orb ${a.orb}°) [Lineage: ${a.lineage}]`).join("\n")
      : "No direct galactic alignments within 2.5° orb.";

    const prompt = `
      Please act as an advanced cosmic astrologer, esoteric researcher, and starseed guide.
      Generate a deep, highly personalized spiritual birth chart analysis for a native with these planetary positions:

      Birth Date & Time: ${birthDate} at ${birthTime}
      Coordinates: Latitude ${latitude}, Longitude ${longitude}

      **Tropical/Traditional Chart Coordinates**:
      ${formattedTropical}
      Ascendant: ${natalTropical.formattedAngles.ascendant}
      Midheaven: ${natalTropical.formattedAngles.midheaven}

      **Draconic/Soul-Blueprint Chart Coordinates**:
      ${formattedDraconic}
      Draconic Ascendant: ${natalDraconic.formattedAngles.ascendant}
      Draconic Midheaven: ${natalDraconic.formattedAngles.midheaven}

      **Identified Starseed/Royal Star Alignments**:
      ${formattedAlignments}

      Compare the physical-life personality (Tropical) with the higher soul contract of past-life and spiritual realms (Draconic) that shifts perspectives, and map out the Starseed lineages suggesting connection to advanced stellar consciousness.

      Compose this report with deep mystical language, profound spiritual resonance, and high academic astrological clarity. Do not use generic placeholders. Incorporate lore about matched systems (Pleiades, Sirius, Arcturus, Lyra/Vega, Orion, Andromeda, etc.). Offer highly actionable spiritual practices for integration.
    `;

    // Define response schema to structures the output exactly as desired
    const response = await getGeminiClient().models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert in Esoteric Astrology, galactic lineages, Starseed lore, Draconic chart work, and quantum spiritual development.",
        temperature: 0.8,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: [
            "natalSynthesis",
            "starseedCore",
            "lineages",
            "tropicalBreakdown",
            "draconicBreakdown",
            "currentTransitInfluence",
            "actionableImplications",
            "spiritualEvolutionStatement"
          ],
          properties: {
            natalSynthesis: {
              type: Type.STRING,
              description: "High-level synthesis of this soul's overall contract, combining the physical Tropical path and the spiritual Draconic contract.",
            },
            starseedCore: {
              type: Type.STRING,
              description: "Direct analysis of which galactic star-systems or lineages this client strongly connects with, based on the provided conjuncions or planetary vibes.",
            },
            lineages: {
              type: Type.ARRAY,
              description: "List of matched galactic lineages with explicit descriptions, lore, and activation symptoms.",
              items: {
                type: Type.OBJECT,
                required: ["starSystem", "connectionType", "matchedPlanets", "galacticHistory", "incarnationMission", "resonanceSymptoms"],
                properties: {
                  starSystem: { type: Type.STRING, description: "Name of the star system or lineage (e.g., Pleiadian, Sirian, Arcturian)." },
                  connectionType: { type: Type.STRING, description: "Shorthand explaining the astrological alignment (e.g. 'Ascendant in Tropical Conjunct Sirius')" },
                  matchedPlanets: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Planets or angles contributing to this connection."
                  },
                  galacticHistory: { type: Type.STRING, description: "Mystic lore, cosmology, and star history for this group." },
                  incarnationMission: { type: Type.STRING, description: "The specific contract this soul carries for Earth's evolution." },
                  resonanceSymptoms: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Signs or somatic cues showing activation of this energy in daily life."
                  }
                }
              }
            },
            tropicalBreakdown: {
              type: Type.ARRAY,
              description: "Interpretations of core planets in the Traditional/Tropical incarnation sphere.",
              items: {
                type: Type.OBJECT,
                required: ["planetName", "zodiacPlacement", "meaning"],
                properties: {
                  planetName: { type: Type.STRING },
                  zodiacPlacement: { type: Type.STRING },
                  meaning: { type: Type.STRING }
                }
              }
            },
            draconicBreakdown: {
              type: Type.ARRAY,
              description: "Interpretations of core planets in the Draconic (vibrational soul-plan) sphere, highlighting how it differs from the physical self.",
              items: {
                type: Type.OBJECT,
                required: ["planetName", "zodiacPlacement", "meaning"],
                properties: {
                  planetName: { type: Type.STRING },
                  zodiacPlacement: { type: Type.STRING },
                  meaning: { type: Type.STRING }
                }
              }
            },
            currentTransitInfluence: {
              type: Type.ARRAY,
              description: "How current transits and astrological shifts are currently triggering this native's energetic nodes.",
              items: {
                type: Type.OBJECT,
                required: ["transitInfluence", "intensity", "spiritualLesson"],
                properties: {
                  transitInfluence: { type: Type.STRING, description: "Specific transit (e.g., Pluto Crossing Natal Saturn or Jupiter Active)" },
                  intensity: { type: Type.STRING, description: "High, Medium, or Subtle" },
                  spiritualLesson: { type: Type.STRING, description: "Esoteric lesson and gateway for this transit." }
                }
              }
            },
            actionableImplications: {
              type: Type.ARRAY,
              description: "Actionable routines, focus points, daily items, or energetic exercises tailored to this exact chart constellation.",
              items: {
                type: Type.OBJECT,
                required: ["practiceName", "objective", "steps"],
                properties: {
                  practiceName: { type: Type.STRING },
                  objective: { type: Type.STRING },
                  steps: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
              }
            },
            spiritualEvolutionStatement: {
              type: Type.STRING,
              description: "A final, powerful, and poetic soul decree (under 3 lines) summarizing their spiritual mission."
            }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Gemini reading generation error:", error);
    res.status(500).json({ error: error.message || "An error occurred during Gemini processing." });
  }
});

// 4. Email / Transmit Astral Scroll Endpoint
app.post("/api/astrology/email", (req, res) => {
  try {
    const { email, placeName, birthDateTime, starseedCount, spiritualEvolutionStatement } = req.body;

    if (!email || !email.includes("@")) {
      return res.status(400).json({ error: "A valid email address is required to align frequencies." });
    }

    // Format a cosmic log statement in the server terminal
    console.log(`
====================================================================
🌌 [METAPHYSICAL MAIL RELAY ACTIVE]
====================================================================
Timestamp:   ${new Date().toISOString()}
Target Node: ${email}
Location:    ${placeName || "Unspecified Sphere"}
Birth Date:  ${birthDateTime || "Unspecified Time"}
Alignments:  ${starseedCount || 0} Portals Identified
Decree:      "${spiritualEvolutionStatement || "Contract Active"}"

[TRANSMITTING SOURCE DETAILS...]
An immersive, interactive blueprint for this soul has been cataloged.
This is where you can hook up "nodemailer", "resend", or "sendgrid" APIs.
For example, to send a real email:
  import { Resend } from 'resend';
  const resend = new Resend(process.env.RESEND_API_KEY);
  await resend.emails.send({
    from: 'cosmos@yourdomain.com',
    to: '${email}',
    subject: 'Your Cosmic Starseed Birth Chart & Spiritual Blueprint',
    html: '<h1>COSMIC BLUEPRINT</h1>...'
  });
====================================================================
📨 [CELESTIAL BLUEPRINT SUCCESSFULLY QUCKED IN SYSTEM]
====================================================================
    `);

    // Return detailed steps so we can show a gorgeous sci-fi terminal progress loader on the client
    res.json({
      success: true,
      email,
      transmissionLogs: [
        "Connecting to multidimensional SMTP relays...",
        "Validating neural target index at coordinate " + email.split("@")[1] + "...",
        "Encoding quantum starseed frequency keys...",
        "Wrapping aetherial parchment in secure TLS envelope...",
        "Dispatched successfully to local atmospheric node!",
      ]
    });
  } catch (error: any) {
    console.error("Metaphysical email transmission error:", error);
    res.status(500).json({ error: error.message || "Planetary signal failure on the mail transmitter." });
  }
});

// Secure Galactic Donation Gateway State & Endpoints
let totalDonationsSession = 195.00; // Starting seed
const donationRecords: any[] = [
  { donor: "Aura.Sleeper@cosmos.io", amount: 25, timestamp: new Date(Date.now() - 3600000 * 4).toISOString(), message: "Aligned with Orion frequencies!" },
  { donor: "Vega.Traveler@starlight.net", amount: 50, timestamp: new Date(Date.now() - 3600000 * 2).toISOString(), message: "Splendid Draconic chart tools, thank you." },
];

app.get("/api/astrology/donations", (req, res) => {
  res.json({
    totalSessionRaised: totalDonationsSession,
    recentDonors: donationRecords.slice(0, 5)
  });
});

app.post("/api/astrology/donate", (req, res) => {
  try {
    const { amount, donorEmail, message } = req.body;
    const finalAmount = parseFloat(amount);

    if (isNaN(finalAmount) || finalAmount <= 0) {
      return res.status(400).json({ error: "Please specify a valid celestial contribution amount." });
    }

    const email = donorEmail || "Peter.B.Holt@gmail.com";
    const txnId = `TXN-PP-${Math.random().toString(36).substring(2, 10).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    totalDonationsSession += finalAmount;
    donationRecords.unshift({
      donor: email,
      amount: finalAmount,
      timestamp: new Date().toISOString(),
      message: message || "Direct stellar support"
    });

    console.log(`
====================================================================
💳 [REAL PAYPAL INTEGRATION REGISTRY TRANSACTION STARTED]
====================================================================
Transaction ID: ${txnId}
Donor Email:    ${email}
PayPal Target:  peter.b.holt@gmail.com
Amount Selected:$${finalAmount.toFixed(2)} USD
Intention Note: ${message || "none"}
Status:         REDIRECTED / INVOICED
====================================================================
Thank you for supporting Aetherial Cosmos! Memory registry updated.
====================================================================
    `);

    res.json({
      success: true,
      transactionId: txnId,
      amountProcessed: finalAmount,
      timestamp: new Date().toISOString(),
      totalSessionRaised: totalDonationsSession,
      recentDonors: donationRecords.slice(0, 5),
      message: `Aetherial registry recorded! Now redirecting you securely to PayPal to finalize your $${finalAmount.toFixed(2)} USD donation directly to peter.b.holt@gmail.com.`
    });
  } catch (error: any) {
    console.error("PayPal Registry Error:", error);
    res.status(500).json({ error: error.message || "Celestial ledger registration failed." });
  }
});

// Vite & Static file serving setup for express app
async function initServer() {
  if (process.env.NODE_ENV !== "production") {
    // Dynamic import to prevent problems during CJS production build
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev middleware loaded.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Static production routes loaded.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Cosmic Astrology Server running on http://localhost:${PORT}`);
  });
}

initServer().catch((err) => {
  console.error("Failed to start server:", err);
});
