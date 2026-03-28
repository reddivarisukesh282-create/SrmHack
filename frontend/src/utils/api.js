import { insforge } from "./insforge";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Helper to get token
const getAuthHeaders = async () => {
  // Note: InsForge SDK handles authentication automatically via cookies to its own API.
  // The custom backend might require this. We avoid calling the non-existent getSession()
  // to prevent a frontend crash.
  const token = localStorage.getItem('insforge_token');
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export const api = {
  // Users (Auth)
  syncUser: async (userData) => {
    // Only call this on signup to insert user into public.users
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/users/sync`, {
      method: "POST",
      headers,
      body: JSON.stringify(userData),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to sync user with backend");
    return data;
  },

  getMe: async () => {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/users/me`, {
      headers,
    });
    if (!res.ok) throw new Error("Failed to fetch profile");
    return res.json();
  },

  // Tasks
  getTasks: async (filters = {}) => {
    const params = new URLSearchParams(filters);
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/tasks?${params}`, {
      headers,
    });
    return res.json();
  },

  getMyUploadedTasks: async () => {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/tasks/doctor/tasks`, {
      headers,
    });
    if (!res.ok) return [];
    return res.json();
  },

  getTask: async (id) => {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/tasks/${id}`, {
      headers,
    });
    return res.json();
  },

  createTask: async (data) => {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/tasks`, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error || "Failed to create task");
    }
    return res.json();
  },

  updateTask: async (id, data) => {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/tasks/${id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(data),
    });
    return res.json();
  },

  // Annotations
  submitAnnotation: async (data) => {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/annotations`, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    });
    if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to submit");
    }
    return res.json();
  },

  getTaskAnnotations: async (taskId) => {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/annotations/task/${taskId}`, {
      headers,
    });
    return res.json();
  },

  getDoctorAnnotations: async () => {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/annotations/doctor/me`, {
      headers,
    });
    if (!res.ok) return [];
    return res.json();
  },

  approveAnnotation: async (id, txHash) => {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/annotations/${id}/approve`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ txHash }),
    });
    return res.json();
  },

  rejectAnnotation: async (id, feedback) => {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/annotations/${id}/reject`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ feedback }),
    });
    return res.json();
  },

  // Upload
  uploadImage: async (file) => {
    const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '')}`;
    const { data, error } = await insforge.storage.from("scans").upload(fileName, file);
    if (error) throw new Error("Upload failed: " + error.message);
    
    const { data: publicData } = insforge.storage.from("scans").getPublicUrl(fileName);
    return { imageUrl: publicData.publicUrl };
  },
};
