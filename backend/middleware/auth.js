import insforge from "../db.js";
import { verifyInsForgeToken } from "../utils/verifyToken.js";

const authMiddleware = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
    try {
      const { user: authUser, error: authError } = await verifyInsForgeToken(token);
      
      if (authError || !authUser) {
        return res.status(401).json({ error: "Invalid InsForge session" });
      }

      // 2. Fetch extended user profile from public.users mapping the IDs
      const { data, error } = await insforge
        .from("users")
        .select("id, email, name, role, is_verified, wallet_address, rep_score, rep_completed, rep_rejected, total_earnings")
        .eq("id", authUser.id)
        .single();
        
      if (error || !data) {
        // User is authenticated in InsForge but missing from public schema (sync failed!)
        return res.status(401).json({ error: "User profile not established in database. Try logging out and back in." });
      }
      
      req.user = { 
        ...data, 
        _id: data.id, 
        isVerified: data.is_verified, 
        walletAddress: data.wallet_address 
      };
      
      next();
    } catch (error) {
      console.error("Auth Middleware Error:", error);
      res.status(401).json({ error: "Not authorized, token failed" });
    }
  }

  if (!token) {
    res.status(401).json({ error: "Not authorized, no token provided" });
  }
};

const doctorMiddleware = (req, res, next) => {
  if (req.user && req.user.role === "doctor") {
    if (!req.user.isVerified) {
      return res.status(403).json({ error: "Doctor is pending verification" });
    }
    next();
  } else {
    res.status(403).json({ error: "Doctor access required" });
  }
};

const companyMiddleware = (req, res, next) => {
  if (req.user && req.user.role === "company") {
    next();
  } else {
    res.status(403).json({ error: "Company access required" });
  }
};

// No longer exporting generateToken as InsForge handles JWT issuance
export { authMiddleware, doctorMiddleware, companyMiddleware };
