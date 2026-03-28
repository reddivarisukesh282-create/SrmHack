import { createContext, useContext, useState, useEffect } from "react";
import { api } from "../utils/api";
import { insforge } from "../utils/insforge";

const AuthContext = createContext(null);

export function WalletProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isConnecting, setIsConnecting] = useState(true);

  const loadUserProfile = async () => {
    try {
      const userData = await api.getMe();
      setUser(userData);
    } catch (err) {
      console.warn("Failed to load user profile", err);
    } finally {
      setIsConnecting(false);
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data, error } = await insforge.auth.getCurrentUser();
        if (data?.user) {
          await loadUserProfile();
        } else {
          setIsConnecting(false);
        }
      } catch (err) {
        console.error("Auth init error:", err);
        setIsConnecting(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    setIsConnecting(true);
    try {
      const { data, error } = await insforge.auth.signInWithPassword({ email, password });
      if (error) throw error;
      
      if (data?.accessToken) {
        localStorage.setItem('insforge_token', data.accessToken);
      } else if (data?.session?.access_token) {
        localStorage.setItem('insforge_token', data.session.access_token);
      }

      // State is caught by onAuthStateChange, but we want to return the profile to the component immediately.
      // Wait for session to apply to getAuthHeaders() properly (already handled by SDK).
      const profile = await api.getMe();
      setUser(profile);
      return profile;
    } finally {
      setIsConnecting(false);
    }
  };

  const register = async (userData) => {
    setIsConnecting(true);
    try {
      const { email, password, name, role, verificationId } = userData;
      const { data, error } = await insforge.auth.signUp({ 
        email, 
        password,
        options: {
          data: { name, role, verificationId }
        }
      });
      if (error) throw error;

      if (data?.accessToken) {
        localStorage.setItem('insforge_token', data.accessToken);
      } else if (data?.session?.access_token) {
        localStorage.setItem('insforge_token', data.session.access_token);
      }

      // Ensure the newly created InsForge user metadata is properly saved into public.users.
      await api.syncUser({ email, name, role, verificationId });
      
      const profile = await api.getMe();
      setUser(profile);
      return profile;
    } finally {
      setIsConnecting(false);
    }
  };

  const logout = async () => {
    await insforge.auth.signOut();
    localStorage.removeItem('insforge_token');
    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    isConnecting,
    isConnected: !!user,
    isDoctor: user?.role === "doctor",
    isCompany: user?.role === "company",
    isAdmin: user?.role === "admin",
    isVerified: user?.is_verified === true || user?.isVerified === true,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useWallet (now Auth) must be used within WalletProvider");
  return context;
}
