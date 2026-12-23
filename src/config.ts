import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadEnv(filePath: string) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf-8');
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx !== -1) {
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      process.env[key] = val;
    }
  }
}

loadEnv(path.resolve(__dirname, '../.env'));

export const CONFIG = {
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  stitch: {
    projectId: process.env.STITCH_PROJECT_ID || '13694637465817419411',
    designSystemId: process.env.STITCH_DESIGN_SYSTEM_ID || 'assets/17016213740634252121',
    indexScreenId: process.env.STITCH_INDEX_SCREEN_ID || 'df1dc55eb1a940ee83588e6286e8e6b4',
    detailScreenId: process.env.STITCH_DETAIL_SCREEN_ID || 'f6359eda35434f24af32fa06bf12b97d',
    protocol01ScreenId: process.env.STITCH_PROTOCOL_01_SCREEN_ID || 'f6359eda35434f24af32fa06bf12b97d',
    categoryScreenId: process.env.STITCH_CATEGORY_SCREEN_ID || '0b08eba8b77f42a2b185f5b269396abb',
    policyScreenId: process.env.STITCH_POLICY_SCREEN_ID || '285a57f6e7a34611b452b4568c64b1e7',
    notFoundScreenId: process.env.STITCH_NOT_FOUND_SCREEN_ID || '7629dd490aeb4f9ba986b1077143685d',
  }
};
