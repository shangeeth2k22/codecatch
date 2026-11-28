import { useEffect, useState } from "react";
import api from "./api/client";

export default function App(){
  const [status , setStatus] = useState("checking...");

  useEffect(() =>{
    api.get("/health")
     .then((res)=> setStatus(JSON.stringify(res.data)))
     .catch(() => setStatus("cannot reach server"));
  },[]);

  return <h1 className="text-2xl p-8">Server : {status}</h1>
}
