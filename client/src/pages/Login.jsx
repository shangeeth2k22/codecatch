import { Link, Navigate, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import eyeIcon from "../assets/eye.svg";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import eyeOffIcon from "../assets/eye-off.svg";
import { GoogleLogin } from "@react-oauth/google";


export default function Login(){
    const { user , login , googleLogin} = useAuth();
    const navigate = useNavigate();

    const [email , setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword , setShowPassword] = useState(false);
    const [error , setError] = useState("");
    const [busy , setBusy] = useState(false);

    if(user){
        return <Navigate to="/" replace />
    }

    async function handleSubmit(e){
        e.preventDefault();
        setError("");

        if(!email || !password){
            setError("Please enter your email and password");
            return;
        }

        setBusy(true);
        try{
            await login(email,password);
            navigate("/");
        }
        catch(err){
            setError(err.response?.data?.message || "Something went wrong. Please try again.");
        }
        finally{
            setBusy(false);
        }
    }

    async function handleGoogle(credentialResponse) {
        setError("");
        try{
            await googleLogin(credentialResponse.credential);
            navigate("/");
        }
        catch(err){
            setError(err.response?.data?.message || "Google login failed. Please try again.")
        }
    }






    return(
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-[440px] flex flex-col items-center gap-8">
                <Logo />

                <div className="w-full bg-surface rounded-2xl shadow-soft px-8 py-9 flex flex-col gap-6">

                    <div className="text-center flex flex-col gap-2">
                        <h1 className="text-[32px] font-semibold tracking-tight">Welcome back</h1>
                        <p className="text-muted text-balance">Log in to CodeCatch to check your code.</p>
                    </div>

                    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">

                        {error && (
                            <p className="rounded-xl bg-[#FEE4E2] text-[#912018] text-[15px] px-4 py-3">
                                {error}
                            </p>
                        )}

                        <div className="flex flex-col gap-2">
                            <label htmlFor="email" className="text-[15px] font-medium">Email</label>
                            <input
                                id = "email"
                                type ="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e)=> setEmail(e.target.value)}
                                className="h-11 px-4 rounded-xl border border-line bg-white placeholder:text-muted focus:outline-none focus:border-primary"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label htmlFor="password" className="text-[15px] font-medium">Password</label>
                            <div className="relative">
                                <input 
                                    id = "password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full h-11 pl-4 pr-13 rounded-xl border border-line bg-white placeholder:text-muted focus:outline-none focus:border-primary" 
                                />
                                <button
                                    type ="button"
                                    aria-label ={showPassword ? "Hide password": "Show password"}
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-1 top-0 w-11 h-11 flex items-center justify-center">
                                        <img src={showPassword ? eyeOffIcon : eyeIcon} alt="" className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled = {busy}
                            className="mt-1 h-12 rounded-full bg-primary text-white font-semibold shadow-[0_6px_14px_rgba(107,70,229,0.28)] hover:bg-primary-dark disabled:opacity-60"
                        >
                            {busy? "Logging in..." : "Log in"}
                        </button>
                    </form>

                    <div className="flex items-center gap-3 text-sm text-muted">
                        <div className="h-px flex-1 bg-line" />
                            or
                        <div className="h-px flex-1 bg-line" />
                    </div>

                    {/* Google button */}
                    <div className="flex justify-center">
                        <GoogleLogin 
                            onSuccess={handleGoogle}
                            onError={()=> setError("Google login failed. Please try again.")}
                            text="continue_with"
                            shape="pill"
                            size ="large"
                        />
                    </div>

                    <p className="text-center  text-[15px] text-muted">
                        Don't have an account?{" "}
                        <Link to="/signup" className="font-semibold text-primary hover:text-primary-dark ">
                            Sign up
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}