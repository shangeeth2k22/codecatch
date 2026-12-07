import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";
import Spinner from "./Spinner";

export default function ProtectedRoute ({children}) {
    const { user , loading} = useAuth();

    if(loading){
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-2">
                <Logo />
                <Spinner />
            </div>
        )
    }

    if(!user){
        return <Navigate to="/login" replace />
    }

    return children;
}