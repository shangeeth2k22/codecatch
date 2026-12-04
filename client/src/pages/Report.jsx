import { Link, useParams } from "react-router-dom";
import TopBar from "../components/TopBar";

export default function Report(){
    const { id } = useParams(); // the :id from the URL /c/:id

    return (
    <div className="min-h-screen">
      <TopBar />
      <main className="max-w-[1120px] mx-auto px-6 pt-8 pb-14 flex flex-col gap-4">
        <Link to="/" className="self-start text-sm font-medium text-primary hover:text-primary-dark">
          ‹ Home
        </Link>
        <h1 className="text-[32px] font-bold tracking-tight">Report</h1>
        <p className="text-muted">Comparison id: {id}. </p>
      </main>
    </div>
  );
}