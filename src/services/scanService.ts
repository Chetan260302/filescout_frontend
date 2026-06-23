import api from "@/helpers/axios";
import { ENDPOINTS } from "@/helpers/endpoints/endpoints";



export const getScanHistory = async(page:number,size:number)=>{
    try {
        const response = await api.get(ENDPOINTS.SCAN.HISTORY,{params:{
            page,
            size
        }})
        return response.data
    } catch (error) {
        throw error
    }
}

export const getScanDetails = async(id:number | string, query: string = "", page: number = 0, size: number = 10)=>{
    try {
        const response = await api.get(ENDPOINTS.SCAN.DETAILS(Number(id)), {
            params: { query, page, size }
        })
        return response.data
    } catch (error) {
        throw error
    }
}

export const deleteScan = async(id:number | string)=>{
    try {
        const response = await api.delete(ENDPOINTS.SCAN.DELETE(Number(id)))
        return response.data
    } catch (error) {
        throw error
    }
}

export const getScanStats = async()=>{
    try {
        const response = await api.get(ENDPOINTS.SCAN.STATS)
        return response.data
    } catch (error) {
        throw error
    }
}

export const searchScans = async(query:string, page: number = 0, size: number = 10)=>{
    try {
        const response = await api.get(ENDPOINTS.SCAN.SEARCH,{params:{keyword: query, page, size}})
        return response.data
    } catch (error) {
        throw error
    }
}

export const createScan = async(url:string)=>{
    try {
        const response = await api.post(ENDPOINTS.SCAN.CREATE,{url:url})
        return response.data
    } catch (error) {
        throw error
    }
}