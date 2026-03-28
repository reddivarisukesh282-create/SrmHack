import { createClient } from '@insforge/sdk';
const insforge = createClient('https://p45xf3kz.us-east.insforge.app', 'ik_145cbe76bcf5d6aefa839fca03cf3c30');
try {
  await insforge.auth.getUser("undefined");
  console.log("Did not throw");
} catch(e) {
  console.log("THREW EXCEPTION:", e.message);
}
