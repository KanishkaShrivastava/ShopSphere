import { createSlice } from "@reduxjs/toolkit";
import api from "../../api/v1/axios";

const AUTH_STORAGE_KEY = "shopsphere_auth";

const loadAuth = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return { user: null };
    const parsed = JSON.parse(raw);
    return {
      user: parsed.user || null,
    };
  } catch {
    return { user: null };
  }
};

const saveAuth = (auth) => {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
  } catch {
    // Ignore storage errors
  }
};

export async function loginUser({ email, password }) {
  const response = await api.post("/auth/login", {
    email: email.trim().toLowerCase(),
    password,
  });
  return { user: response.data.user };
}

export async function registerUser({ name, email, password }) {
  const response = await api.post("/auth/register", {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
  });
  return { user: response.data.user };
}

export async function logoutUser() {
  try {
    await api.post("/auth/logout");
  } catch {
    // Clear local state even if server is unreachable
  }
}

const initialAuth = loadAuth();

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: initialAuth.user,
  },
  reducers: {
    setCredentials: (state, action) => {
      const { user } = action.payload;
      state.user = user;
      saveAuth({ user });
    },
    logout: (state) => {
      state.user = null;
      try {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;

export const selectCurrentUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => Boolean(state.auth.user);

export default authSlice.reducer;
