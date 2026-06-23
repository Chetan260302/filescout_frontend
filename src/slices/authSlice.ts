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
const initialState: AuthState = {
    loading: false,
    error: null,
    accessToken: localStorage.getItem("accessToken") || null,
    refreshToken: localStorage.getItem("refreshToken") || null,
    isAuthenticated: !!localStorage.getItem("accessToken"),
    user: localStorage.getItem("userEmail") ? { 
        email: localStorage.getItem("userEmail") || "",
        fullName: localStorage.getItem("userFullName") || ""
    } : null
}

export const LoginUser = createAsyncThunk(
    "auth/login",
    async (payload: LoginRequest, { rejectWithValue }) => {
        try {
            return await login(payload)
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
            localStorage.removeItem("accessToken")
            localStorage.removeItem("refreshToken")
            localStorage.removeItem("userEmail")
            localStorage.removeItem("userFullName")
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
                state.accessToken = responseData.accessToken;
                state.refreshToken = responseData.refreshToken;
                state.isAuthenticated = true;
                state.user = { 
                    email: responseData.email || "",
                    fullName: responseData.fullName || "" 
                };
                localStorage.setItem("accessToken", responseData.accessToken);
                localStorage.setItem("refreshToken", responseData.refreshToken);
                localStorage.setItem("userEmail", responseData.email || "");
                localStorage.setItem("userFullName", responseData.fullName || "");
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
                localStorage.setItem("accessToken", responseData.accessToken);
                localStorage.setItem("refreshToken", responseData.refreshToken);
                localStorage.setItem("userEmail", responseData.email || "");
                localStorage.setItem("userFullName", responseData.fullName || "");
            }).addCase(RegisterUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
    }
})


export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer