import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

// Resolve current directory in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.resolve(__dirname, '..');
const PDF_DIR = path.join(PROJECT_ROOT, 'src', 'pdf');
const DB_JSON_PATH = path.join(PROJECT_ROOT, 'src', 'data', 'rehabDatabase.json');
const ENV_PATH = path.join(PROJECT_ROOT, '.env');
const CACHE_PATH = path.join(PROJECT_ROOT, 'src', 'data', '.parsed-pdfs.json');

// Helper to load Gemini API key from environment or local .env file
function getGeminiApiKey() {
  if (process.env.GEMINI_API_KEY) {
    return process.env.GEMINI_API_KEY;
  }

  if (fs.existsSync(ENV_PATH)) {
    const envContent = fs.readFileSync(ENV_PATH, 'utf-8');
    const match = envContent.match(/^GEMINI_API_KEY=(.+)$/m);
    if (match && match[1]) {
      return match[1].trim();
    }
  }

  return null;
}

// Structured Response Schema for Gemini
const schema = {
  type: "OBJECT",
  properties: {
    categories: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          id: { type: "STRING", description: "Lowercase kebab-case ID, e.g. 'shoulder', 'lower-back', 'neck'" },
          name: { type: "STRING", description: "Human-readable name of the body part category, e.g. 'Shoulder', 'Lower Back'" },
          description: { type: "STRING", description: "Brief description of the body part category and the focus of the exercises" },
          iconName: { type: "STRING", description: "An Ionicons name appropriate for this category, e.g. 'fitness-outline', 'body-outline', 'shield-outline', 'walk-outline', 'shapes-outline', 'hand-left-outline', 'foot-outline', 'people-outline'" },
          conditions: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                id: { type: "STRING", description: "Lowercase snake_case ID of the condition, e.g. 'rotator_cuff_rehab', 'cervical_stiffness'" },
                name: { type: "STRING", description: "Name of the condition" },
                description: { type: "STRING", description: "Description of the condition and rehab focus" },
                exercises: {
                  type: "ARRAY",
                  items: {
                    type: "OBJECT",
                    properties: {
                      id: { type: "STRING", description: "Unique snake_case ID for the exercise, e.g. 'shoulder_pendulum'" },
                      name: { type: "STRING", description: "Name of the exercise" },
                      category: { type: "STRING", enum: ["Warmup", "Stretching", "Strengthening", "Cool Down", "Recovery"] },
                      reps: { type: "STRING", description: "Repetitions, e.g. '10 repetitions'" },
                      sets: { type: "STRING", description: "Sets, e.g. '3 sets'" },
                      holdDuration: { type: "STRING", description: "Optional hold duration if applicable, e.g. '5 seconds'" },
                      daysPerWeek: { type: "STRING", description: "Frequency, e.g. '4-5' or '5-7'" },
                      targetMuscles: { type: "ARRAY", items: { type: "STRING" }, description: "Muscles targeted by the exercise" },
                      equipment: { type: "STRING", description: "Equipment needed, e.g. 'None' or 'Resistance band' or 'Sturdy wall'" },
                      instructions: { type: "ARRAY", items: { type: "STRING" }, description: "Step-by-step instructions" },
                      warnings: { type: "ARRAY", items: { type: "STRING" }, description: "Safety warnings and contraindications" },
                      commonMistakes: { type: "ARRAY", items: { type: "STRING" }, description: "Common alignment or performance mistakes to avoid" },
                      tags: { type: "ARRAY", items: { type: "STRING" }, description: "Helper tags, e.g. ['isometric', 'strengthening', 'no-equipment']" }
                    },
                    required: ["id", "name", "category", "reps", "sets", "daysPerWeek", "targetMuscles", "equipment", "instructions", "warnings", "commonMistakes"]
                  }
                }
              },
              required: ["id", "name", "description", "exercises"]
            }
          }
        },
        required: ["id", "name", "description", "iconName", "conditions"]
      }
    }
  },
  required: ["categories"]
};

async function parsePdfWithGemini(pdfPath, apiKey) {
  const fileName = path.basename(pdfPath);
  console.log(`Sending ${fileName} to Gemini API...`);

  const fileBuffer = fs.readFileSync(pdfPath);
  const base64Data = fileBuffer.toString('base64');

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Analyze the provided rehab/conditioning program PDF document.
Extract all rehab exercises, categorizing them by body part category and condition.
For each exercise, extract the name, category (Warmup, Stretching, Strengthening, Cool Down, Recovery), repetitions, sets, hold duration, days per week, target muscles, equipment, step-by-step instructions, safety warnings, common mistakes, and relevant tags.

Generate IDs using lowercase snake_case or kebab-case where appropriate:
- Category ID: e.g. 'shoulder', 'lower-back', 'neck'
- Condition ID: e.g. 'rotator_cuff_rehab', 'cervical_stiffness'
- Exercise ID: e.g. 'shoulder_pendulum', 'chin_tucks'

Be extremely thorough and extract all exercises described in the document.`
              },
              {
                inlineData: {
                  mimeType: 'application/pdf',
                  data: base64Data
                }
              }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: schema
        }
      })
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errorText}`);
  }

  const result = await response.json();
  const textResponse = result.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!textResponse) {
    throw new Error('Empty response from Gemini API');
  }

  return JSON.parse(textResponse);
}

// Helpers for cache-based idempotency (skip unchanged PDFs)
function getFileHash(filePath) {
  const buffer = fs.readFileSync(filePath);
  return crypto.createHash('md5').update(buffer).digest('hex');
}

function loadCache() {
  if (fs.existsSync(CACHE_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(CACHE_PATH, 'utf-8'));
    } catch (e) {
      console.warn('Could not parse cache file, starting fresh:', e.message);
    }
  }
  return {};
}

function saveCache(cache) {
  fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2), 'utf-8');
}

async function main() {
  console.log('--- Rehab Exercises PDF Parser ---');

  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    console.error('Error: GEMINI_API_KEY is not set. Please set it in your environment or add it to a .env file.');
    process.exit(1);
  }

  if (!fs.existsSync(PDF_DIR)) {
    console.error(`Error: PDF directory not found at ${PDF_DIR}`);
    process.exit(1);
  }

  const files = fs.readdirSync(PDF_DIR).filter(file => file.toLowerCase().endsWith('.pdf'));
  if (files.length === 0) {
    console.log(`No PDF files found in ${PDF_DIR}. Add PDF files first.`);
    process.exit(0);
  }

  console.log(`Found ${files.length} PDF files to process.`);

  // Load existing database if it exists, to allow gradual merging
  let consolidatedCategories = [];
  if (fs.existsSync(DB_JSON_PATH)) {
    try {
      consolidatedCategories = JSON.parse(fs.readFileSync(DB_JSON_PATH, 'utf-8'));
      console.log(`Loaded ${consolidatedCategories.length} existing categories from database.`);
    } catch (e) {
      console.warn('Could not parse existing database JSON, starting fresh.', e.message);
    }
  }

  function mergeCategory(newCat) {
    const existingCat = consolidatedCategories.find(c => c.id === newCat.id);
    if (!existingCat) {
      consolidatedCategories.push(newCat);
      return;
    }

    // Merge conditions
    for (const newCond of newCat.conditions) {
      const existingCond = existingCat.conditions.find(cond => cond.id === newCond.id);
      if (!existingCond) {
        existingCat.conditions.push(newCond);
      } else {
        // Merge exercises
        for (const newEx of newCond.exercises) {
          const existingExIndex = existingCond.exercises.findIndex(ex => ex.id === newEx.id);
          if (existingExIndex === -1) {
            existingCond.exercises.push(newEx);
          } else {
            // Overwrite with newer parsed version
            existingCond.exercises[existingExIndex] = newEx;
          }
        }
      }
    }
  }

  const cache = loadCache();
  const nextCache = { ...cache };
  let dbChanged = false;

  for (const file of files) {
    const pdfPath = path.join(PDF_DIR, file);
    const fileHash = getFileHash(pdfPath);

    if (cache[file] === fileHash) {
      console.log(`Skipping unchanged PDF: ${file} (matches cached hash)`);
      continue;
    }

    try {
      const parsedData = await parsePdfWithGemini(pdfPath, apiKey);
      if (parsedData && parsedData.categories) {
        console.log(`Successfully parsed ${file}. Merging data...`);
        for (const category of parsedData.categories) {
          mergeCategory(category);
        }
        nextCache[file] = fileHash;
        dbChanged = true;
      } else {
        console.warn(`Warning: Parsed data from ${file} did not contain categories.`);
      }
    } catch (error) {
      console.error(`Error parsing ${file}:`, error.message);
    }
  }

  if (dbChanged) {
    // Ensure directories exist
    fs.mkdirSync(path.dirname(DB_JSON_PATH), { recursive: true });

    // Write out the consolidated JSON
    fs.writeFileSync(DB_JSON_PATH, JSON.stringify(consolidatedCategories, null, 2), 'utf-8');
    saveCache(nextCache);
    console.log(`\nSuccess! Database updated at ${DB_JSON_PATH}`);
  } else {
    console.log('\nNo updates to database required (all PDFs up-to-date).');
  }
  
  // Print summary
  console.log('\n--- Extraction Summary ---');
  for (const cat of consolidatedCategories) {
    console.log(`Category: ${cat.name} (${cat.id})`);
    for (const cond of cat.conditions) {
      console.log(`  - Condition: ${cond.name} (${cond.id}) -> ${cond.exercises.length} exercises`);
    }
  }
}

main().catch(console.error);
