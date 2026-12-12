# AC & DC Electric Machines — Interactive 3D Explainer

A cinematic, procedural Three.js + React 18 interactive 3D studio for exploring **3-Phase AC Squirrel-Cage Induction Motors** and **Shunt-Wound Brushed DC Commutator Motors**, complete with **English & हिन्दी (Hindi)** UI and voice narration.

## Machines & Features
### 1. 3-Phase AC Induction Motor (`IE3-160M • 15.0 kW`)
- **11 Procedural CAD Subassemblies:** Ribbed sand-cast stator frame (21 cooling fins, riveted nameplate), 52-sheet M400-50A laminated stator core (36 slots), 3-phase U/V/W copper coils with Nomex cuffs, 44-sheet skewed rotor core (28 slots, 12.86° skew), die-cast aluminium squirrel cage, 42CrMo4 stepped shaft with DIN 6885 keyway, front locating & rear floating ball bearings, 9-blade radial cooling impeller, perforated fan cowl, and IEC 6-stud terminal box.
- **Working Mode:** 3-phase 120° oscilloscope, rotating $P$-pole air-gap flux field, slip-driven rotor speed ($N_s = 120f/P$, $N_r = N_s(1-s)$), induced bar currents, `50/60 Hz` & `2P–8P` selectors, and **Forward/Reverse phase-sequence reversal**.

### 2. Shunt-Wound Brushed DC Commutator Motor (`IEC 160 • 12.0 kW`)
- **11 Procedural CAD Subassemblies:** Rolled-steel magnetic return yoke, 4 main salient poles + 4 neutral-axis interpoles, shunt field + series interpole coils, 46-sheet 24-slot laminated armature core, 24 lap-wound copper coils, 24-segment mica-insulated copper commutator + risers, 4 spring-loaded carbon brushes on a brass rocker ring, stepped armature shaft, front & ventilated rear shields + bearings, and `A1/A2` + `F1/F2` DC terminal box.
- **Working Mode:** Stationary 4-pole field flux, commutated armature coil current reversal across brush neutral planes, live $E_b = V_a - I_a R_a$ & speed oscilloscope, $V_a$ / $I_f$ (field weakening) / $I_a$ sliders, and **Armature Polarity Reversal**.

### Platform Features
- **Home Showcase + Bilingual (`EN | हिं`) Experience:** Concise engineering specs, "How It Works" breakdown per part, captions, and voice narrations in both English and Hindi (Devanagari).
- **Privacy-Safe Hand-Tracking Pointer Mode:** Toggle **Hand Cam** (`Front` or `Rear` camera) using MediaPipe Hand Landmarker—video stays completely hidden (no face or body shown), rendering only a subtle hand cursor:
  - **Open Palm (`🖐️`)** → Smooth Exploded Disassembly
  - **Closed Fist (`✊`)** → Reassemble Motor
  - **Index Finger (`☝️`)** → Move 3D pointer & pinch or dwell-hold on any component to inspect its details
- **Voice Narration:** Hybrid ElevenLabs (`eleven_flash_v2_5` multilingual with exact character timestamps) + Web Speech API fallback (`en-IN` and `hi-IN`).
- **Dark & Light Frosted Glass Themes:** Obsidian Titanium Studio & Bright White Cyclorama Glass, fully responsive across Desktop and Mobile.

## Local Development
```bash
npm install
cp .env.example .env   # Optional: paste your VITE_ELEVENLABS_API_KEY
npm run dev
```

## Deploying to Vercel
1. Import `peooozz/Ac-machine-model` in the **Vercel Dashboard** (**Add New → Project**).
2. Keep the **Vite** preset (`Build Command`: `npm run build`, `Output Directory`: `dist`).
3. Add Environment Variable `VITE_ELEVENLABS_API_KEY` = your ElevenLabs key (`sk_...`), then click **Deploy** (redeploy if you add or rotate the key later).
