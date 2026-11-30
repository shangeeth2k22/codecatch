import { Link } from "react-router-dom";
import Logo from "../components/Logo";

const inputClass = "h-11 px-4 rounded-xl border border-line bg-white placeholder:text-muted focus:outline-none focus:border-primary";

export default function Signup(){
    return(
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-[440px] flex flex-col items-center gap-8">
                <Logo />

                <div className="w-full bg-surface rounded-2xl shadow-soft px-8 py-9 flex flex-col gap-6">
                    {/*Title Card*/}
                    <div className="text-center flex flex-col gap-2">
                        <h1 className="text-[32px] font-semibold tracking-tight">Create your account</h1>
                        <p className="text-muted">Start catching copied code in seconds.</p>
                    </div>

                    <form className="flex flex-col gap-5">
                        {/*Name*/}
                        <div className="flex flex-col gap-2">
                            <label htmlFor="name" className="text-[15px] font-medium">Name</label>
                            <input id="name" type="text" placeholder="Your full name" className={inputClass}/>
                        </div>

                        {/*Email*/}
                        <div className="flex flex-col gap-2">
                            <label htmlFor="email" className="text-[15px] font-medium">Email</label>
                            <input id="email" type="email" placeholder="you@example.com" className={inputClass} />
                        </div>

                        {/*password*/}
                        <div className="flex flex-col gap-2">
                            <label htmlFor="password" className="text-[15px] font-medium">Password</label>
                            <input id="password" type="password" placeholder="At least 8 characters" className={inputClass}/>
                        </div>

                        {/*confirm password*/}
                        <div className="flex flex-col gap-2">
                            <label htmlFor="confirm" className="text-[15px] font-medium" >Confirm password</label>
                            <input id="confirm" type="password" placeholder="Type your password again" className={inputClass} />
                        </div>

                        {/*Button*/}
                        <button
                            type="submit"
                            className="mt-1 h-12 rounded-full bg-primary text-white font-semibold shadow-[0_6px_14px_rgba(107,70,229,0.28)] hover:bg-primary-dark disabled:opacity-60"
                        >
                            Create account
                        </button>
                    </form>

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
