import { createClient } from "@insforge/sdk";
const insforge = createClient({ baseUrl: 'http://u.insforge.app', anonKey: 'k' });
console.log("Auth methods:", Object.keys(insforge.auth));
