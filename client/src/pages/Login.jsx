import { Link } from "react-router-dom";
import Logo from "../components/Logo";

export default function Login(){
    return(
        <div className="p-8 space-y-4">
            <Logo />
            <h1 className="text-2xl font-bold">Login page</h1>
            <Link to="/signup" className="text-purple-600 underline">Go to Signup</Link>
        </div>
    );
}