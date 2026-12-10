# 3-Phase Squirrel-Cage Induction Motor — Interactive 3D Explainer

A cinematic, procedural Three.js + React 18 interactive 3D explainer of a **15 kW, 4-pole, 400V Δ / 690V Y IE3-160M squirrel-cage AC induction motor** built with zero external 3D model files.

## Features
- **11 Procedural CAD Subassemblies:** Sand-cast ribbed stator frame (21 axial fins, laser-etched nameplate), 52-sheet M400-50A laminated stator core (36 slots), 3-phase U/V/W copper windings with Nomex slot cuffs, 44-sheet skewed rotor core (28 slots, 12.86° skew), die-cast aluminium squirrel cage, stepped 42CrMo4 shaft with DIN 6885 keyway, front locating & rear floating ball bearings, 9-blade radial impeller, perforated steel fan cowl, and IEC 6-stud terminal box.
- **Sequential Exploded Disassembly:** Staged mechanical disassembly from 0% to 100% (`Explode` scrub slider) with floating part badges and smooth camera framing.
- **Live Electromagnetic Simulation (`Working` Mode):** Synchronized 3-phase 120° oscilloscope, rotating $P$-pole air-gap flux field, slip-driven rotor speed ($N_s = 120f/P$, $N_r = N_s(1-s)$), induced squirrel-cage bar currents, selectable frequency (`50/60 Hz`) & poles (`2P–8P`), and interactive **Forward/Reverse phase-sequence swap**.
- **Interactive Cutaway:** Real-time cross-section slice depth slider (`Slice`) exposing internal laminations, coils, and spinning squirrel-cage rotor.
- **Voice Narration & Guided Tour:** Hybrid ElevenLabs (`eleven_flash_v2_5` with character timestamps) + Web Speech API provider featuring British, US, and **Indian English (`en-IN`)** voices with synced word highlighting.
- **Dark & Transparent Light Glass Themes:** Switch seamlessly between Obsidian Titanium Studio and Daylight Frosted Glass.

## Local Development
```bash
npm install
cp .env.example .env   # Optional: paste your VITE_ELEVENLABS_API_KEY
npm run dev
```

## Deploying to Vercel
1. Push your repository to GitHub.
2. In the **Vercel Dashboard**, click **Add New → Project** and import your GitHub repository (`peooozz/Ac-machine-model`).
3. Leave the detected **Vite** preset (`Build Command`: `npm run build`, `Output Directory`: `dist`).
4. Open **Environment Variables** before clicking Deploy and add:
   - **Name:** `VITE_ELEVENLABS_API_KEY`
   - **Value:** your ElevenLabs API key (`sk_...`)
5. Click **Deploy**. *(Note: If you add or rotate `VITE_ELEVENLABS_API_KEY` after an initial deploy, trigger **Redeploy** so Vite embeds the updated environment variable into the bundle.)*
