import { createClient } from '@insforge/sdk';

const INSFORGE_URL = process.env.INSFORGE_URL;
const INSFORGE_API_KEY = process.env.INSFORGE_API_KEY;

export async function verifyInsForgeToken(token) {
  try {
    const client = createClient({
      baseUrl: INSFORGE_URL,
      anonKey: INSFORGE_API_KEY,
      isServerMode: true,
      edgeFunctionToken: token
    });

    const { data, error } = await client.auth.getCurrentUser();

    if (error || !data?.user) {
      console.error("InsForge token verify failed:", error?.message || "No user found");
      return { user: null, error: error || new Error("Invalid token") };
    }

    return { user: data.user, error: null };
  } catch (err) {
    console.error("InsForge token verify exception:", err);
    return { user: null, error: err };
  }
}
