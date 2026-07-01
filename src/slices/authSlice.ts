import { login, registerUser } from "@/services/authService"
import { LoginRequest, RegisterRequest } from "@/types/auth.types"
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"

interface AuthState {
    loading: boolean
    error: string | null
    accessToken: string | null
    refreshToken: string | null
    isAuthenticated: boolean
    user: {
        email: string
        fullName: string
    } | null
}

// Helper to get token from either storage
const getStoredToken = (key: string) => localStorage.getItem(key) || sessionStorage.getItem(key);

const initialState: AuthState = {
    loading: false,
    error: null,
    accessToken: getStoredToken("accessToken") || null,
    refreshToken: getStoredToken("refreshToken") || null,
    isAuthenticated: !!getStoredToken("accessToken"),
    user: getStoredToken("userEmail") ? { 
        email: getStoredToken("userEmail") || "",
        fullName: getStoredToken("userFullName") || ""
    } : null
}

// Helper to save auth data to the chosen storage
const saveToStorage = (data: { accessToken: string; refreshToken: string; email: string; fullName: string }, rememberMe: boolean) => {
    const storage = rememberMe ? localStorage : sessionStorage;
    // Clear from both storages first
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userFullName");
    localStorage.removeItem("rememberMe");
    sessionStorage.removeItem("accessToken");
    sessionStorage.removeItem("refreshToken");
    sessionStorage.removeItem("userEmail");
    sessionStorage.removeItem("userFullName");

    storage.setItem("accessToken", data.accessToken);
    storage.setItem("refreshToken", data.refreshToken);
    storage.setItem("userEmail", data.email);
    storage.setItem("userFullName", data.fullName);

    // Always save rememberMe preference in localStorage so we can read it later
    if (rememberMe) {
        localStorage.setItem("rememberMe", "true");
    }
};

export const LoginUser = createAsyncThunk(
    "auth/login",
    async (payload: LoginRequest & { rememberMe?: boolean }, { rejectWithValue }) => {
        try {
            const result = await login({ email: payload.email, password: payload.password })
            return { ...result, rememberMe: payload.rememberMe ?? false }
        } catch (error: any) {
            return rejectWithValue(error?.response?.data?.message || "Login failed")
        }

    }
)

export const RegisterUser = createAsyncThunk(
    "auth/register",
    async (payload: RegisterRequest, { rejectWithValue }) => {
        try {
            return await registerUser(payload)
        } catch (error: any) {
            return rejectWithValue(error?.response?.data?.message || "Registration failed")
        }

    }
)

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        logout: (state) => {
            state.accessToken = null
            state.refreshToken = null
            state.isAuthenticated = false
            state.user = null
            // Clear from both storages
            localStorage.removeItem("accessToken")
            localStorage.removeItem("refreshToken")
            localStorage.removeItem("userEmail")
            localStorage.removeItem("userFullName")
            localStorage.removeItem("rememberMe")
            sessionStorage.removeItem("accessToken")
            sessionStorage.removeItem("refreshToken")
            sessionStorage.removeItem("userEmail")
            sessionStorage.removeItem("userFullName")
        },
        clearError: (state) => {
            state.error = null
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(LoginUser.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(LoginUser.fulfilled, (state, action) => {
                state.loading = false
                const responseData = action.payload.data;
                const rememberMe = action.payload.rememberMe ?? false;
                state.accessToken = responseData.accessToken;
                state.refreshToken = responseData.refreshToken;
                state.isAuthenticated = true;
                state.user = { 
                    email: responseData.email || "",
                    fullName: responseData.fullName || "" 
                };
                saveToStorage({
                    accessToken: responseData.accessToken,
                    refreshToken: responseData.refreshToken,
                    email: responseData.email || "",
                    fullName: responseData.fullName || ""
                }, rememberMe);
            }).addCase(LoginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(RegisterUser.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(RegisterUser.fulfilled, (state, action) => {
                state.loading = false
                const responseData = action.payload.data;
                state.accessToken = responseData.accessToken;
                state.refreshToken = responseData.refreshToken;
                state.isAuthenticated = true;
                state.user = { 
                    email: responseData.email || "",
                    fullName: responseData.fullName || "" 
                };
                // New registrations always use localStorage (remember by default)
                saveToStorage({
                    accessToken: responseData.accessToken,
                    refreshToken: responseData.refreshToken,
                    email: responseData.email || "",
                    fullName: responseData.fullName || ""
                }, true);
            }).addCase(RegisterUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
    }
})


export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer