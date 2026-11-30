import { Link } from "react-router-dom";
import Logo from "../components/Logo";
import eyeIcon from "../assets/eye.svg";

export default function Login(){
    return(
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-[440px] flex flex-col items-center gap-8">
                <Logo />

                <div className="w-full bg-surface rounded-2xl shadow-soft px-8 py-9 flex flex-col gap-6">

                    <div className="text-center flex flex-col gap-2">
                        <h1 className="text-[32px] font-semibold tracking-tight">Welcome back</h1>
                        <p className="text-muted">Log in to CodeCatch to check your code.</p>
                    </div>

                    <form className="flex flex-col gap-5">
                        <div className="flex flex-col gap-2">
                            <label htmlFor="email" className="text-[15px] font-medium">Email</label>
                            <input
                                id = "email"
                                type ="email"
                                placeholder="you@example.com"
                                className="h-11 px-4 rounded-xl border border-line bg-white placeholder:text-muted focus:outline-none focus:border-primary"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label htmlFor="password" className="text-[15px] font-medium">Password</label>
                            <div className="relative">
                                <input 
                                    id = "password"
                                    type="password"
                                    placeholder="Enter your password"
                                    className="w-full h-11 pl-4 pr-13 rounded-xl border border-line bg-white placeholder:text-muted focus:outline-none focus:border-primary" 
                                />
                                <button
                                    type ="button"
                                    aria-label ="Show password"
                                    className="absolute right-1 top-0 w-11 h-11 flex items-center justify-center">
                                        <img src={eyeIcon} alt="" className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="mt-1 h-12 rounded-full bg-primary text-white font-semibold shadow-[0_6px_14px_rgba(107,70,229,0.28)] hover:bg-primary-dark"
                        >
                            Log in
                        </button>
                    </form>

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