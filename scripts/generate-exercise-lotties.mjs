#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

// ESM directory resolution
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── Paths ──────────────────────────────────────────────────────────────────────
const PROJECT_ROOT = path.resolve(__dirname, '..');
const BASE_LOTTIE_PATH = path.join(PROJECT_ROOT, 'scratch', 'dc69d87e-1189-11ee-a705-f7cb6318356f.json');
const DB_JSON_PATH = path.join(PROJECT_ROOT, 'src', 'data', 'rehabDatabase.json');
const ENV_PATH = path.join(PROJECT_ROOT, '.env');
const LOTTIE_OUTPUT_DIR = path.join(PROJECT_ROOT, 'assets', 'exercises');

// ── Config ─────────────────────────────────────────────────────────────────────
const TEXT_MODEL = 'gemini-3.5-flash';
const API_COOLDOWN_MS = 2000;

// ── Helpers ────────────────────────────────────────────────────────────────────

function getGeminiApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
  if (fs.existsSync(ENV_PATH)) {
    const match = fs.readFileSync(ENV_PATH, 'utf-8').match(/^GEMINI_API_KEY=(.+)$/m);
    if (match?.[1]) return match[1].trim();
  }
  return null;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Recursive helper to freeze shape paths at their t=0 value
function freezeShapes(items) {
  if (!items) return;
  for (const it of items) {
    if (it.ty === 'sh' && it.ks && it.ks.a === 1) {
      if (it.ks.k && it.ks.k[0] && it.ks.k[0].s && it.ks.k[0].s[0]) {
        const firstVal = it.ks.k[0].s[0];
        it.ks.a = 0;
        it.ks.k = firstVal;
      }
    }
    if (it.it) {
      freezeShapes(it.it);
    }
  }
}

// ── Lottie Compilation using base character ────────────────────────────────────

function compileCharacterLottie(baseData, rotations) {
  // Deep clone base data
  const data = JSON.parse(JSON.stringify(baseData));

  // Truncate main composition to 30 frames
  data.op = 30;

  // Clean main composition layers. We only want a single background and one character comp layer.
  data.layers = [
    {
      "ddd": 0,
      "ind": 1,
      "ty": 0, // Precomp reference
      "nm": "Character Comp",
      "refId": "comp_0",
      "sr": 1,
      "ks": {
        "o": { "a": 0, "k": 100 },
        "r": { "a": 0, "k": 0 },
        "p": { "a": 0, "k": [492.5, 442.5, 0] },
        "a": { "a": 0, "k": [492.5, 442.5, 0] },
        "s": { "a": 0, "k": [100, 100, 100] }
      },
      "ao": 0,
      "w": 985,
      "h": 885,
      "ip": 0,
      "op": 30,
      "st": 0,
      "bm": 0
    },
    {
      "ddd": 0,
      "ind": 2,
      "ty": 1, // Solid color layer
      "nm": "White Background",
      "sr": 1,
      "ks": {
        "o": { "a": 0, "k": 100 },
        "r": { "a": 0, "k": 0 },
        "p": { "a": 0, "k": [492.5, 442.5, 0] },
        "a": { "a": 0, "k": [492.5, 442.5, 0] },
        "s": { "a": 0, "k": [100, 100, 100] }
      },
      "ao": 0,
      "sw": 985,
      "sh": 885,
      "sc": "#ffffff",
      "ip": 0,
      "op": 30,
      "st": 0,
      "bm": 0
    }
  ];

  // Modify precomp assets
  const precomp = data.assets.find(a => a.id === "comp_0");
  if (!precomp) throw new Error("Could not find comp_0 precomp in base Lottie file");

  // Filter layers to keep ONLY Character 1 layers (indices 58 to 84)
  const char1Layers = precomp.layers.filter(l => l.ind >= 58 && l.ind <= 84);

  // Map rotations keys to layer names
  const rotationMapping = {
    "than": "than",
    "co": "co",
    "dau": "dau",
    "canh_tay_R": "canh tay R",
    "cang_tay_R": "cang tay R",
    "tay_R": "tay R",
    "canh_tay_L": "canh tay L",
    "cang_tay_L": "cang tay L",
    "ban_tay_L": "ban tay L",
    "dui_R": "dui R",
    "chan_R": "chan R",
    "dui_L": "dui L",
    "chan_L": "chan L",
    "mong": "mong"
  };

  // Adjust timing and insert rotation keyframes for selected layers
  for (const layer of char1Layers) {
    layer.ip = 0;
    layer.op = 30;

    // 1. FREEZE POSITION: Stop any original translation/deformations
    if (layer.ks && layer.ks.p && layer.ks.p.a === 1) {
      if (layer.ks.p.k && layer.ks.p.k[0] && layer.ks.p.k[0].s) {
        const firstPos = layer.ks.p.k[0].s;
        layer.ks.p.a = 0;
        layer.ks.p.k = firstPos;
      }
    }

    // 2. FREEZE SHAPE PATHS: Stop original skeletal mesh deforming
    if (layer.shapes) {
      freezeShapes(layer.shapes);
    }

    // 3. APPLY CUSTOM ROTATION KEYFRAMES
    const mappingKey = Object.keys(rotationMapping).find(k => rotationMapping[k] === layer.nm);
    if (mappingKey) {
      const rotVal0 = rotations.frame_0[mappingKey];
      const rotVal15 = rotations.frame_15[mappingKey];

      // Set rotation property ks.r to animated
      layer.ks.r = {
        "a": 1, // Animated
        "k": [
          {
            "t": 0,
            "s": [rotVal0],
            "h": 0
          },
          {
            "t": 15,
            "s": [rotVal15],
            "h": 0
          },
          {
            "t": 30,
            "s": [rotVal0]
          }
        ],
        "ix": 10
      };
    }
  }

  precomp.layers = char1Layers;

  return data;
}

// ── Gemini Joint Rotation Extraction ───────────────────────────────────────────

async function requestJointRotations(exerciseName, instructions, apiKey) {
  const systemPrompt = `You are a biomechanics assistant. Your task is to output the joint rotation angles (in degrees) for a 2D vector character performing a specific exercise.
The character is viewed from a side-profile perspective.
You must define two frames:
- frame_0: The starting/resting position of the exercise.
- frame_15: The action/peak engagement position of the exercise.

The joint rotation values are in degrees. Positive rotates clockwise, negative rotates counter-clockwise.
Joint keys to output rotation values for:
- than: Torso tilt (neutral is 0, lean forward is positive/negative depending on orientation)
- co: Neck tilt relative to torso
- dau: Head tilt relative to neck
- canh_tay_R: Right upper arm (shoulder angle)
- cang_tay_R: Right forearm (elbow angle)
- tay_R: Right hand (wrist angle)
- canh_tay_L: Left upper arm (shoulder angle)
- cang_tay_L: Left forearm (elbow angle)
- ban_tay_L: Left hand (wrist angle)
- dui_R: Right thigh (hip flexion)
- chan_R: Right leg (knee flexion)
- dui_L: Left thigh (hip flexion)
- chan_L: Left leg (knee flexion)
- mong: Pelvis/hip angle

Ensure rotation values are anatomically correct and smooth for: "${exerciseName}".`;

  const userPrompt = `Exercise Name: "${exerciseName}"
Instructions:
${instructions.map((inst, i) => `${i + 1}. ${inst}`).join('\n')}

Please output valid JSON conforming to the requested schema.`;

  const schema = {
    type: "OBJECT",
    properties: {
      description: { type: "STRING" },
      frame_0: {
        type: "OBJECT",
        properties: {
          than: { type: "NUMBER" },
          co: { type: "NUMBER" },
          dau: { type: "NUMBER" },
          canh_tay_R: { type: "NUMBER" },
          cang_tay_R: { type: "NUMBER" },
          tay_R: { type: "NUMBER" },
          canh_tay_L: { type: "NUMBER" },
          cang_tay_L: { type: "NUMBER" },
          ban_tay_L: { type: "NUMBER" },
          dui_R: { type: "NUMBER" },
          chan_R: { type: "NUMBER" },
          dui_L: { type: "NUMBER" },
          chan_L: { type: "NUMBER" },
          mong: { type: "NUMBER" }
        },
        required: ["than", "co", "dau", "canh_tay_R", "cang_tay_R", "tay_R", "canh_tay_L", "cang_tay_L", "ban_tay_L", "dui_R", "chan_R", "dui_L", "chan_L", "mong"]
      },
      frame_15: {
        type: "OBJECT",
        properties: {
          than: { type: "NUMBER" },
          co: { type: "NUMBER" },
          dau: { type: "NUMBER" },
          canh_tay_R: { type: "NUMBER" },
          cang_tay_R: { type: "NUMBER" },
          tay_R: { type: "NUMBER" },
          canh_tay_L: { type: "NUMBER" },
          cang_tay_L: { type: "NUMBER" },
          ban_tay_L: { type: "NUMBER" },
          dui_R: { type: "NUMBER" },
          chan_R: { type: "NUMBER" },
          dui_L: { type: "NUMBER" },
          chan_L: { type: "NUMBER" },
          mong: { type: "NUMBER" }
        },
        required: ["than", "co", "dau", "canh_tay_R", "cang_tay_R", "tay_R", "canh_tay_L", "cang_tay_L", "ban_tay_L", "dui_R", "chan_R", "dui_L", "chan_L", "mong"]
      }
    },
    required: ["description", "frame_0", "frame_15"]
  };

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${TEXT_MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          { role: 'user', parts: [{ text: systemPrompt + '\n\n' + userPrompt }] }
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: schema
        }
      }),
    },
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText.slice(0, 300)}`);
  }

  const result = await response.json();
  const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Empty response from Gemini API');
  }

  return JSON.parse(text);
}

// ── Main ───────────────────────────────────────────────────────────────────────

async function main() {
  console.log('╔══════════════════════════════════════╗');
  console.log('║   Rigged Character Lottie Generator  ║');
  console.log('╚══════════════════════════════════════╝\n');

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    console.error('Error: GEMINI_API_KEY not set.');
    process.exit(1);
  }

  if (!fs.existsSync(BASE_LOTTIE_PATH)) {
    console.error(`Error: Base Lottie template not found at ${BASE_LOTTIE_PATH}`);
    process.exit(1);
  }

  const baseLottie = JSON.parse(fs.readFileSync(BASE_LOTTIE_PATH, 'utf-8'));

  if (!fs.existsSync(DB_JSON_PATH)) {
    console.error(`Error: Exercise database not found at ${DB_JSON_PATH}`);
    process.exit(1);
  }

  const database = JSON.parse(fs.readFileSync(DB_JSON_PATH, 'utf-8'));
  const allExercises = database.flatMap((cat) =>
    cat.conditions.flatMap((cond) => cond.exercises),
  );

  const seen = new Set();
  const uniqueExercises = allExercises.filter((ex) => {
    if (seen.has(ex.id)) return false;
    seen.add(ex.id);
    return true;
  });

  const testExercises = uniqueExercises.slice(0, 5);

  console.log(`Generating premium animations for 5 test exercises:\n`);
  testExercises.forEach((ex, idx) => console.log(`  ${idx + 1}. ${ex.name} (${ex.id})`));
  console.log('');

  fs.mkdirSync(LOTTIE_OUTPUT_DIR, { recursive: true });

  let generated = 0;

  for (const exercise of testExercises) {
    const lottiePath = path.join(LOTTIE_OUTPUT_DIR, `${exercise.id}.json`);
    console.log(`[${generated + 1}/5] Extracting rotations for: ${exercise.name}...`);

    try {
      const rotations = await requestJointRotations(
        exercise.name,
        exercise.instructions,
        apiKey
      );

      console.log(`  ├─ Biomechanics: "${rotations.description}"`);
      console.log('  ├─ Compiling rigged character shapes with joint rotations...');

      const lottieJson = compileCharacterLottie(baseLottie, rotations);

      fs.writeFileSync(lottiePath, JSON.stringify(lottieJson, null, 2), 'utf-8');
      generated++;

      const sizeKb = (JSON.stringify(lottieJson).length / 1024).toFixed(1);
      console.log(`  └─ ✓ Saved Rigid Character Lottie (${sizeKb} KB): ${path.relative(PROJECT_ROOT, lottiePath)}\n`);

      await sleep(API_COOLDOWN_MS);
    } catch (error) {
      console.error(`  └─ ✗ Failed to generate: ${error.message}\n`);
      await sleep(API_COOLDOWN_MS);
    }
  }

  // ── Generate TypeScript Registry ─────────────────────────────────────────────
  const registryPath = path.join(PROJECT_ROOT, 'src', 'data', 'exerciseAnimations.ts');
  const registryContent = [
    '// This file is auto-generated by generate-exercise-lotties.mjs. Do not edit directly.',
    '',
    'export const exerciseAnimations: Record<string, any> = {',
    testExercises.map((ex) => `  "${ex.id}": require('../../assets/exercises/${ex.id}.json'),`).join('\n'),
    '};',
    ''
  ].join('\n');
  fs.writeFileSync(registryPath, registryContent, 'utf-8');
  console.log(`✓ Auto-generated registry mapping 5 test exercises.`);
}

main().catch(console.error);
