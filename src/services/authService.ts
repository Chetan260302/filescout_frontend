import api from "@/helpers/axios";
import { ENDPOINTS } from "@/helpers/endpoints/endpoints";
import { LoginRequest, RegisterRequest } from "@/types/auth.types";


export const login = async(data:LoginRequest)=>{
    try {
        const response = await api.post(ENDPOINTS.AUTH.LOGIN,data)
        return response.data
    } catch (error) {
        throw error
    }
}

export const registerUser = async(data:RegisterRequest) =>{
    try {
        const response = await api.post(ENDPOINTS.AUTH.REGISTER,data)
        return response.data
    } catch (error) {
        throw error
    }
}

export const forgotPassword = async(email: string) => {
    try {
        const response = await api.post(ENDPOINTS.AUTH.FORGOT_PASSWORD, { email })
        return response.data
    } catch (error) {
        throw error
    }
}

export const resetPassword = async(token: string, newPassword: string) => {
    try {
        const response = await api.post(ENDPOINTS.AUTH.RESET_PASSWORD, { token, newPassword })
        return response.data
    } catch (error) {
        throw error
    }
}
