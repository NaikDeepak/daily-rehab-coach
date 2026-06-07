import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.resolve(__dirname, '..');
const tsPath = path.join(PROJECT_ROOT, 'src', 'data', 'rehabDatabase.ts');
const jsonPath = path.join(PROJECT_ROOT, 'src', 'data', 'rehabDatabase.json');

const tsContent = fs.readFileSync(tsPath, 'utf-8');

if (tsContent.includes('databaseJson') || tsContent.includes('rehabDatabase.json')) {
  console.log('rehabDatabase.ts has already been migrated to use JSON. No conversion needed.');
  process.exit(0);
}

const arrayStartIndex = tsContent.indexOf('[');
const arrayEndIndex = tsContent.lastIndexOf(']') + 1;
const arrayString = tsContent.substring(arrayStartIndex, arrayEndIndex);

// Safely evaluate the JS array literal
const data = eval(arrayString);

fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2), 'utf-8');
console.log('Successfully converted rehabDatabase.ts to rehabDatabase.json');
