import { createSlice } from "@reduxjs/toolkit";

const getStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    if (!raw || raw === "null" || raw === "undefined") return null;
    const parsed = JSON.parse(raw);
    return parsed && (parsed.userid || parsed.username || parsed.id) ? parsed : null;
  } catch (e) {
    return null;
  }
};

const storedUser = getStoredUser();
const storedToken = localStorage.getItem("token");
const hasToken = !!(storedToken && storedToken !== "null" && storedToken !== "undefined");

const initialState = {
  user: storedUser,
  isLoggedIn: !!(hasToken || storedUser),
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    login: (state, action) => {
      state.user = action.payload;
      state.isLoggedIn = true;
      if (action.payload) {
        localStorage.setItem("user", JSON.stringify(action.payload));
      }
    },

    logout: (state) => {
      state.user = null;
      state.isLoggedIn = false;
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    },
  },
});

export const { login, logout } = authSlice.actions;

export default authSlice.reducer;