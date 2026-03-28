import express from "express";
const router = express.Router();
import insforge from "../db.js";
import { authMiddleware } from "../middleware/auth.js";
import { verifyInsForgeToken } from "../utils/verifyToken.js";

// POST /api/users/sync - Sync InsForge Auth User to public.users
router.post("/sync", async (req, res) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }
    
    if (!token) {
      return res.status(401).json({ error: "No token provided for sync" });
    }

    const { user: authUser, error: authError } = await verifyInsForgeToken(token);
    if (authError || !authUser) {
      return res.status(401).json({ error: "Invalid InsForge session" });
    }

    const { email, name, role, verificationId } = req.body;
    
    // Check if Already exists
    const { data: existingUser } = await insforge.from("users").select("id").eq("id", authUser.id).single();
    if (existingUser) {
        return res.status(200).json({ message: "User already synced" });
    }

    const is_verified = role === "doctor" ? true : false;
    const userRole = role || "company";

    // Pass a dummy string to satisfy the existing `password TEXT NOT NULL` constraint without breaking schema
    const dummyPasswordHash = "insforge_managed_external_auth";

    const { data: newUser, error } = await insforge
      .from("users")
      .insert([{
        id: authUser.id,
        name: name || authUser.email.split('@')[0],
        email: email.toLowerCase(),
        password: dummyPasswordHash,
        role: userRole,
        verification_id: userRole === "doctor" ? verificationId : null,
        is_verified,
        wallet_address: req.body.walletAddress ? req.body.walletAddress.toLowerCase() : null
      }])
      .select()
      .single();

    if (error) {
      console.error("Insert User Error -> Sync:", error);
      return res.status(400).json({ error: "Failed to sync user data: " + error.message });
    }

    res.status(201).json({ success: true, user: newUser });
    console.log(`🆕 Synced ${newUser.role} to public.users: ${newUser.email}`);
  } catch (err) {
    console.error("Sync error:", err);
    res.status(500).json({ error: "Sync failed" });
  }
});

// GET /api/users/me - Get current logged in user profile
router.get("/me", authMiddleware, async (req, res) => {
  try {
    // req.user is assigned in authMiddleware straight from public.users!
    const user = req.user;
    
    res.json({
        _id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isVerified: user.isVerified,
        walletAddress: user.walletAddress,
        reputation: {
            score: user.rep_score,
            completed: user.rep_completed,
            rejected: user.rep_rejected
        },
        totalEarnings: user.total_earnings
    });

  } catch (err) {
    res.status(500).json({ error: "Failed to get profile" });
  }
});

// GET /api/users/:address - Preserved for legacy if frontend searches by wallet address
router.get("/:address", async (req, res) => {
  try {
    const { data: user, error } = await insforge
      .from("users")
      .select("id, email, name, role, is_verified, wallet_address, rep_score, rep_completed, rep_rejected, total_earnings")
      .eq("wallet_address", req.params.address.toLowerCase())
      .single();
      
    if (error || !user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({
        _id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isVerified: user.is_verified,
        walletAddress: user.wallet_address,
        reputation: {
            score: user.rep_score,
            completed: user.rep_completed,
            rejected: user.rep_rejected
        },
        totalEarnings: user.total_earnings
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to get user by address" });
  }
});

export default router;
