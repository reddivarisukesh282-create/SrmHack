import dotenv from 'dotenv';
dotenv.config();
import { createClient } from '@insforge/sdk';

const INSFORGE_URL = process.env.INSFORGE_URL;
const INSFORGE_KEY = process.env.INSFORGE_API_KEY;

if (!INSFORGE_URL || !INSFORGE_KEY) {
  console.error("❌ Missing INSFORGE_URL or INSFORGE_API_KEY environment variables.");
  process.exit(1);
}

const _insforge = createClient({
  baseUrl: INSFORGE_URL,
  anonKey: INSFORGE_KEY 
});

const insforge = {
  ..._insforge,
  from: (...args) => _insforge.database.from(...args),
};

export default insforge;
