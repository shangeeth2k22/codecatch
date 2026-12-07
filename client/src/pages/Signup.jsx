import { Link,Navigate,useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import eyeIcon from "../assets/eye.svg"
import eyeOffIcon from "../assets/eye-off.svg"
import { GoogleLogin } from "@react-oauth/google";

const inputClass = "h-11 px-4 rounded-xl border border-line bg-white placeholder:text-muted focus:outline-none focus:border-primary";

export default function Signup(){
    const { user, signup, googleLogin } = useAuth();
    const navigate = useNavigate();

    const [name , setName] = useState("");
    const [email ,setEmail] = useState("");
    const [password , setPassword] = useState("");
    const [confirm, setConfirm] = useState("");
    const [error , setError] = useState("");
    const [busy ,setBusy] = useState(false);
    const [showPassword , setShowPassword] = useState(false);

    if(user){
        return <Navigate to="/" replace />
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");


        if(!name || !email || !password || !confirm){
            setError("Please fill in all the fields");
            return;
        }

        if(password.length<8){
            setError("Password must be at least 8 characters");
            return;
        }

        if(password !== confirm ){
            setError("Passwords do not match");
            return;
        }

        setBusy(true);
        try{
            await signup(name ,email, password);
            navigate("/");
        }
        catch(err){
            setError(err.response?.data?.message || "Something went wrong. Please try again.");
        }
        finally{
            setBusy(false);
        }
    }

    async function handleGoogle(credentialResponse){
        setError("");
        try{
            await googleLogin(credentialResponse.credential);
            navigate("/");
        }
        catch(err){
            setError(err.response?.data?.message || "Google login failed. Please try again");
        }
    }


    return(
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-[440px] flex flex-col items-center gap-8">
                <Logo />

                <div className="w-full bg-surface rounded-2xl shadow-soft px-8 py-9 flex flex-col gap-6">
                    {/*Title Card*/}
                    <div className="text-center flex flex-col gap-2">
                        <h1 className="text-[28px] sm:text-[32px] font-semibold tracking-tight">Create your account</h1>
                        <p className="text-muted">Start catching copied code in seconds.</p>
                    </div>

                    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                        {error && (
                            <p className="rounded-xl bg-[#FEE4E2] text-[#912018] text-[15px] px-4 py-3">
                                {error}
                            </p>
                        )}

                        {/*Name*/}
                        <div className="flex flex-col gap-2">
                            <label htmlFor="name" className="text-[15px] font-medium">Name</label>
                            <input 
                                id="name" 
                                type="text" 
                                placeholder="Your full name" 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className={inputClass}/>
                        </div>

                        {/*Email*/}
                        <div className="flex flex-col gap-2">
                            <label htmlFor="email" className="text-[15px] font-medium">Email</label>
                            <input 
                                id="email" 
                                type="email" 
                                placeholder="you@example.com" 
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className={inputClass} />
                        </div>

                        {/*password*/}
                        <div className="flex flex-col gap-2">
                            <label htmlFor="password" className="text-[15px] font-medium">Password</label>
                            <div className="relative">
                                <input 
                                id="password" 
                                type={showPassword ? "text" : "password"} 
                                placeholder="At least 8 characters" 
                                value={password}
                                onChange={(e)=>setPassword(e.target.value)}
                                className={`${inputClass} w-full pr-13`} />

                                <button
                                    type="button"
                                    aria-label = {showPassword ? "Hide password" : "Show password"}
                                    onClick={()=> setShowPassword(!showPassword)}
                                    className="absolute right-1 top-0 w-11 h-11 flex items-center justify-center"
                                >
                                    <img src={showPassword ? eyeOffIcon : eyeIcon} alt="" className="w-5 h-5" />
                                </button>
                            </div>
                            
                        </div>

                        {/*confirm password*/}
                        <div className="flex flex-col gap-2">
                            <label htmlFor="confirm" className="text-[15px] font-medium" >Confirm password</label>
                            <input 
                                id="confirm" 
                                type={showPassword ? "text" : "password"} 
                                placeholder="Type your password again" 
                                value={confirm}
                                onChange={(e)=> setConfirm(e.target.value)}
                                className={inputClass} />
                        </div>

                        {/*Button*/}
                        <button
                            type="submit"
                            disabled = {busy}
                            className="mt-1 h-12 rounded-full bg-primary text-white font-semibold shadow-[0_6px_14px_rgba(107,70,229,0.28)] hover:bg-primary-dark disabled:opacity-60"
                        >
                            {busy ? "Creating account..." : "Create account"}
                        </button>
                    </form>

                    {/* "or" divider */}
                    <div className="flex items-center gap-3 text-sm text-muted">
                        <div className="h-px flex-1 bg-line" />
                        or
                        <div className="h-px flex-1 bg-line" />
                    </div>

                    {/* Google button */}
                    <div className="flex justify-center">
                        <GoogleLogin
                            onSuccess={handleGoogle}
                            onError={() => setError("Google login failed. Please try again.")}
                            text ="continue_with"
                            shape ="pill"
                            size ="large"
                        />
                    </div>

                    {/* Link to login*/}
                    <p className="text-center text-[15px] text-muted">
                        Already have an account?{" "}
                        <Link to="/login" className="font-semibold text-primary hover:text-primary-dark">
                            Log in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}
