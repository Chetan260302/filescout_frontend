export interface LoginRequest{
    email: string;
    password: string;
}

export interface LoginResponse {
    fullName:string;
    email:string;
    role:string;
    accessToken: string;
    refreshToken: string;
}

export interface RegisterRequest{
    fullName:String;
    email:string;
    password:string;
}

export interface RegisterResponse{
    id:number;
    role:string;
    fullName:string;
    email:string;
    accessToken: string;
    refreshToken: string;
    
}