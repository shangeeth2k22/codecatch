import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import TopBar from "../components/TopBar";
import chevronRight from "../assets/chevron-right.svg";
import searchIcon from "../assets/search.svg";
import api from "../api/client";
import Spinner from "../components/Spinner";

// One pair: click → side-by-side
function PairRow({ pair , threshold }){
    const red = pair.score >= threshold;
    
    return(
        <Link
            to={`/pair/${pair.id}`}
            className="min-h-12 px-3 rounded-xl bg-white flex items-center justify-between gap-3 hover:bg-primary-light transition-colors"
        >
            <span className="text-[15px] min-w-0 truncate">
                {pair.a} <span className="text-muted">↔</span> {pair.b}
            </span>
            <span className={`flex items-center gap-2.5 text-[15px] font-semibold ${red ? "text-alert" : "text-muted"}`}>
                {pair.score}%
                <img src={chevronRight} alt="" className="w-4 h-4"/>
            </span>
        </Link>
    )
}

const TABS = [
    { value : "pairs" , label : "Pairs"},
    { value : "files" , label : "By file"}
]


// One file: its highest score + the file it matches most
function FileRow({ file , threshold, onOpen}){
    const red = file.bestScore >= threshold;

    return(
        <button
            type="button"
            onClick={onOpen}
            className="w-full min-h-14 px-3 py-2 rounded-xl bg-white flex items-center gap-3 text-left hover:bg-primary-light transition-colors"
        >
            <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${red ? "bg-alert" : "bg-clear"}`} />
            <span className="flex-1 min-w-0 flex flex-col">
                <span className="text-[15px] font-medium truncate">{file.label}</span>
                <span className="text-sm text-muted truncate">
                    Best match: {file.bestMatch || "none"}
                </span>
            </span>
            <span className={`flex items-center gap-2.5 text-[15px] font-semibold ${red ? "text-alert" : "text-muted"}`}>
                {file.bestScore}%
                <img src={chevronRight} alt="" className="w-4 h-4" />
            </span>
        </button>
    );
}

export default function AllPairs(){
    const { id } = useParams(); // the comparison id from /c/:id/pairs
    const [search ,setSearch] = useState("");
    const [filter, setFilter] = useState("");
    const [page, setPage] = useState(1);
    const [query,setQuery] = useState("");
    const [data,setData] = useState(null);
    const [error , setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState("pairs");
    const [files, setFiles] = useState(null);
    const [filesError , setFilesError] = useState("");

    // Wait until typing stops (300 ms), then search from page 1
    useEffect(() => {
        const timer = setTimeout(() => {
            setQuery(search.trim());
            setPage(1);
        }, 300);
        return ()=> clearTimeout(timer);
    },[search]);

    // Ask the server whenever the page, search or filter changes
    useEffect(()=>{
        let ignore = false;

        async function load(){
            setLoading(true);
            try{
                const res = await api.get(`/comparisons/${id}/pairs`, {
                  params : { page , search : query, filter}
             });
              if(!ignore){
                  setData(res.data);
                 setError("");
              }
          }
          catch(err){
             if(!ignore){
                 setError(err.response?.data?.message || "Couldn't load the pairs. Refresh to try again.")
             }
         }
         finally{
              if(!ignore){
                 setLoading(false);
             }
          }
       }
        load();

        return () => { ignore = true;};
    },[id,page,query,filter]);

    // Load the files once, the first time the By file tab opens
    useEffect(()=> {
        if(view !== "files" || files){
            return;
        }

        let ignore = false;

        async function loadFiles(){
            try{
                const res = await api.get(`/comparisons/${id}/files`);

                if(!ignore){
                    setFiles(res.data.files);
                }
            }
            catch(err){
                if(!ignore){
                    setFilesError(err.response?.data?.message || "Couldn't load the files. Refresh to try again.")
                }
            }
        }
        loadFiles();

        return () => { ignore = true;};
    },[id, view, files]);

    // Click a file → Pairs tab, searched by that file's name
    function openFile(label){
        setSearch(label);
        setQuery(label);
        setFilter("");
        setPage(1);
        setView("pairs");
    }

    function pickFilter(value){
       setFilter(value);
       setPage(1);
    }

     // Change page, then jump back to the top of the list
     function goToPage(n){
        setPage(n);
        window.scrollTo({top : 0 , behavior : "smooth"});
     }

    // First load, or it failed
    if(error || !data){
       return(
         <div className="min-h-screen">
              <TopBar />

              <main className="max-w-[1000px] mx-auto px-5 pt-7 flex flex-col gap-4">
                <Link to={`/c/${id}`} className="self-start text-sm font-medium text-primary hover:text-primary-dark ">
                     ‹ Report
                </Link>
                                {error ? <p className="text-alert font-medium">{error}</p> : <Spinner />}
             </main>
        </div>
    )
    }

    const filters = [
        {value : "" , label: "All"},
        {value : "red" , label : `≥ ${data.threshold}%`},
        {value : "green" , label : `< ${data.threshold}%`}
    ];

    // By file: search + filter in the browser (max 200 files, so it's fast)
    const shownFiles = (files ?? []).filter((f) => {
        if (query && !f.label.toLowerCase().includes(query.toLowerCase())) return false;
        if (filter === "red") return f.bestScore >= data.threshold;
        if (filter === "green") return f.bestScore < data.threshold;
        return true;
    });

    // End of the subtitle: how many match
    let countText = "";
    if (view === "pairs" && (query || filter)) {
        countText = ` · ${data.total} match`;
    }
    if (view === "files" && files) {
        countText = ` · ${files.length} files`;
        if (query || filter) countText += ` · ${shownFiles.length} match`;
    }

    return(
        <div className="min-h-screen">
            <TopBar />

            <main className="max-w-[1000px] mx-auto px-5 pt-7 pb-14 flex flex-col gap-5">
                {/* Title */}
                <div className="flex flex-col gap-1.5">
                    <Link to={`/c/${id}`} className="self-start text-sm font-medium text-primary hover:text-primary-dark">
                        ‹ Report
                    </Link>
                    <h1 className="text-[28px] font-semibold tracking-tight">All pairs</h1>
                    <span className="text-[15px] text-muted">
                        {data.name} · {data.pairCount} {data.pairCount === 1 ? "pair" : "pairs"}
                        {countText}
                    </span>
                    
                </div>

                {/* Tabs */}
                <div role="tablist" className="flex gap-6 border-b border-line">
                    {TABS.map((t)=> (
                        <button
                            key = {t.value}
                            type = "button"
                            role="tab"
                            aria-selected={view === t.value}
                            onClick={()=>setView(t.value)}
                            className={`h-11 -mb-px border-b-2 text-[15px] font-semibold transition-colors ${
                                view === t.value
                                   ? "border-primary text-primary"
                                   : "border-transparent text-muted hover:text-ink"
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                {/*search + filter*/}
                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex-[1_1_280px] h-11 px-4 rounded-full bg-surface border border-line flex items-center gap-2.5 focus-within:border-primary">
                        <img src={searchIcon} alt="" className="w-[18px] h-[18px] shrink-0" />
                        <label htmlFor="pair-search" className="sr-only">Search by file name</label>
                        <input 
                            id="pair-search"
                            type="search"
                            placeholder="Search by file name"
                            value ={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="flex-1 min-w-0 bg-transparent text-[15px] outline-none placeholder:text-muted"
                        />
                    </div>

                    <div className="flex p-1 rounded-full bg-surface border border-line">
                        {filters.map((f) => (
                            <button
                                key ={f.value}
                                type="button"
                                onClick={() => pickFilter(f.value)}
                                aria-pressed = {filter === f.value}
                                className= {`h-9 px-4 rounded-full text-sm font-semibold transition-colors ${
                                    filter === f.value ? "bg-primary text-white" : "text-muted hover:text-ink"
                                }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* The list */}
                {view === "pairs" && (
                    <>
                <div className={`bg-surface rounded-2xl shadow-soft p-3 flex flex-col gap-1 transition-opacity ${loading ? "opacity-60" : ""}`}>
                    {data.pairs.length === 0 ? (
                        <p className="px-3 py-6 text-center text-muted">No pairs match.</p>
                    ) : (
                        data.pairs.map((p) => (
                            <PairRow key={p.id} pair={p} threshold={data.threshold} />
                        ))
                    )}
                </div>

                {/* Pages */}
                {data.pages > 1 && (
                    <div className="flex items-center justify-center gap-3">
                        <button
                            type = "button"
                            onClick={() => goToPage(page-1)}
                            disabled={page === 1}
                            className="h-10 px-4 rounded-full border border-line bg-surface text-primary text-sm font-semibold hover:bg-primary-light transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            ‹ Previous
                        </button>
                        <span className="text-sm text-muted">
                            Page {page} of {data.pages}
                        </span>
                        <button
                            type = "button"
                            onClick={() => goToPage(page + 1)}
                            disabled={page === data.pages}
                            className="h-10 px-4 rounded-full border border-line bg-surface text-primary text-sm font-semibold hover:bg-primary-light transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            Next ›
                        </button>
                    </div>
                )}
                    </>
                )}

                {view === "files" && (
                    <div className="bg-surface rounded-2xl shadow-soft p-3 flex flex-col gap-1">
                        {filesError ? (
                            <p className="px-3 py-6 text-center text-alert font-medium">{filesError}</p>
                        ) : !files ? (
                            <Spinner />
                        ) : shownFiles.length === 0 ? (
                            <p className="px-3 py-6 text-center text-muted">No files match.</p>
                        ) : (
                            shownFiles.map((f) => (
                                <FileRow
                                    key={f.id}
                                    file={f}
                                    threshold={data.threshold}
                                    onOpen={() => openFile(f.label)}
                                />
                            ))
                        )}
                    </div>
                )}
            </main>
        </div>
    )
}