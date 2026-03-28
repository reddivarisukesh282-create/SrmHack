import { createClient } from '@insforge/sdk';
const insforge = createClient('https://p45xf3kz.us-east.insforge.app', 'ik_145cbe76bcf5d6aefa839fca03cf3c30');
const res = await insforge.auth.signUp({ email: 'test12345@example.com', password: 'password123' });
console.log(JSON.stringify(res, null, 2));
