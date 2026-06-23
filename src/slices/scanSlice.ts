import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { createScan, deleteScan, getScanDetails, getScanHistory, getScanStats } from "@/services/scanService";
import { ScanResponse } from "@/types/scan.types";

interface ScanState {
    loading: boolean;
    error: string | null;
    currentScan: ScanResponse | null;
}
const initialState : ScanState = {
    loading: false,
    error: null,
    currentScan: null,
}

export const ScanUrl = createAsyncThunk(
    "scan/scanUrl",
    async (payload: string, { rejectWithValue }) => {
        try {
            return await createScan(payload)
        } catch (error: any) {
            return rejectWithValue(error?.response?.data?.message || "Scan failed")
        }
    }
)

const scanSlice = createSlice({
    name:"scan",
    initialState,
    reducers:{
        reset:()=>initialState
    },
    extraReducers:(builder)=>{
        builder.addCase(ScanUrl.pending,(state)=>{
            state.loading = true;
            state.error = null;
            state.currentScan = null;
        })
        builder.addCase(ScanUrl.fulfilled,(state,action)=>{
            state.loading = false;
            state.error = null;
            state.currentScan = action.payload.data;
        })
        builder.addCase(ScanUrl.rejected,(state,action)=>{
            state.loading = false;
            state.error = action.payload as string;
            state.currentScan = null;
        })
    }
})

export const {
    reset
} = scanSlice.actions
export default scanSlice.reducer
