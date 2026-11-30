import { useAuth } from "../context/AuthContext";

export default function Home(){
    const { user ,logout} = useAuth();

    return(
        <div className="p-8 space-y-4">
            <h1 className="text-2xl font-bold">Home</h1>
            <p>Hi, {user?.name}</p>
            <button className="border px-4 py-2 rounded" onClick={logout}>Logout</button>
        </div>
    )
}