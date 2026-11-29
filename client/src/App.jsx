import { useAuth } from "./context/AuthContext";

export default function App() {
  const { user , loading , login ,logout} = useAuth();

  if(loading){
    return <p className="p-8">Loading...</p>
  }

  return(
    <div className="p-8 space-y-4">
        <p>User : { user? user.name : "noboby"}</p>
        <button
         className="bg-purple-600 text-white px-4 py-2 rounded"
         onClick={() =>
           login("YOUR_EMAIL", "YOUR_PASSWORD").catch((err)=>
          console.log(err.response?.data?.message))
         }>
          Test login
        </button>
        <button className="border px-4 py-2 rounded ml-2" onClick={logout}>
          Logout
        </button>
    </div>
  );
}