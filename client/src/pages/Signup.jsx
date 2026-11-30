import { Link } from "react-router-dom";


export default function Signup(){
    return(
        <div className="p-8 space-y-4">
            <h1 className="text-2xl font-bold">Signup page</h1>
            <Link to = "/login" className="text-purple-600 underline">Go to Login</Link>
        </div>
    );
}