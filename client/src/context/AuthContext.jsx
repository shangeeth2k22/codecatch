import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({children}){
    const [user , setUser] = useState(null);
    const [loading , setLoading] = useState(true);

    useEffect(()=>{
        const token = localStorage.getItem("token");
        if(!token){
            setLoading(false);
            return;
        }
        api.get("/auth/me")
         .then((res)=> setUser(res.data.user))
         .catch(() => localStorage.removeItem("token"))
         .finally(()=> setLoading(false));
    }, [])

    function saveLogin(data){
        localStorage.setItem("token",data.token);
        setUser(data.user);
    }

    async function login(email, password){
        const res = await api.post("/auth/login", { email , password });
        saveLogin(res.data);
    }

    async function signup(name ,email , password){
        const res = await api.post("/auth/signup" , { name , email , password});
        saveLogin(res.data);
    }

    async function googleLogin(credential){
        const res = await api.post("/auth/google" , {credential});
        saveLogin(res.data);
    }

    function logout(){
        localStorage.removeItem("token");
        setUser(null);
    }

    return(
        <AuthContext.Provider value = { { user , loading ,login ,signup ,googleLogin , logout}}> 
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(){
    return useContext(AuthContext);
}