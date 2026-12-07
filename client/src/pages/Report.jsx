import { useState, useEffect } from "react";
import api from "../api/client";
import { Link, useParams, useNavigate } from "react-router-dom";
import TopBar from "../components/TopBar";
import { LANGUAGE_NAMES } from "../utils/language";
import { shortDate } from "../utils/date";
import alertIcon from "../assets/alert.svg";
import checkIcon from "../assets/check.svg";
import downloadIcon from "../assets/download.svg";
import trashIcon from "../assets/trash.svg";
import editIcon from "../assets/edit.svg";
import chevronDown from "../assets/chevron-down.svg";
import chevronRight from "../assets/chevron-right.svg";
import Spinner from "../components/Spinner";

const GREEN_PREVIEW = 8;
const PAIR_PREVIEW =  5;
const NAME_PREVIEW = 3;

// Big red or green box at the top
function ResultBanner({report , onThreshold}){
  const [editing ,setEditing] = useState(false);
  const [draft, setDraft] = useState(report.threshold);
  const [saving, setSaving] = useState(false);
  const [error , setError] = useState("");

  function startEdit(){
    setDraft(report.threshold);
    setError("");
    setEditing(true);
  }

  async function apply(e){
    e.preventDefault();
    const value= Number(draft);
    if(!Number.isInteger(value) || value < 1 || value > 100){
      setError("Use a whole number from 1 to 100");
      return;
    }
    if(value === report.threshold){
      setEditing(false);
      return;
    }

    setSaving(true);
    try{
      await onThreshold(value);
      setEditing(false);
      setError("");
    }
    catch(err){
      setError(err.response?.data?.message || "Couldn't change the threshold. Try again.")
    }
    finally{
      setSaving(false);
    }
  }

  const count = report.groups.length;
  const hasGroups = count > 0;

  const title = hasGroups
    ? `${count} copy ${count === 1 ? "group" : "groups"} found`
    : "All clear!";

  const sub = hasGroups
    ? `${report.copiedCount} files look copied`
    : `No copying at ${report.threshold}% or more`;

  return(
    <div className={`rounded-[20px] p-6 flex flex-wrap items-center justify-between gap-4 ${
      hasGroups ? "bg-alert-light text-alert" : "bg-clear-light text-clear"
    }`}>
      <div className="flex items-center gap-4">
        <span className="w-[52px] h-[52px] rounded-2xl bg-white flex items-center justify-center shrink-0">
          <img src={hasGroups ? alertIcon : checkIcon} alt="" className="w-6 h-6" />
        </span>
        <div className="flex flex-col gap-0.5">
          <span className="text-[22px] font-bold">{title}</span>
          <span className="text-[15px]">{sub}</span>
        </div>
      </div>

      { editing ? (
        <form onSubmit={apply} className="flex items-center gap-2">
          <label htmlFor="threshold-input" className="sr-only">Threshold</label>
          <div className="h-10 px-3.5 rounded-full bg-white border-[1.5px] border-primary flex items-center ">
            <input
              id = "threshold-input"
              type="number"
              min="1"
              max="100"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
              autoFocus
              className="w-11 text-[15px] text-ink bg-transparent outline-none"
            />
            <span className="text-muted">%</span>
          </div>
          <button
            type = "submit"
            disabled = {saving}
            className="h-10 px-[18px] rounded-full bg-primary hover:bg-primary-dark text-white text-sm font-semibold transition-colors disabled:opacity-60"
          >
            {saving ? "Applying..." : "Apply"}
          </button>
        </form>
      ) : (
        <button
          type = "button"
          onClick={startEdit}
          className="h-10 px-4 rounded-full bg-white text-ink text-sm font-semibold flex items-center gap-2"

        >
          Threshold {report.threshold}%
          <img src={editIcon} alt="" className="w-3.5 h-3.5" />
        </button>
      )}

      {error && <p className="w-full text-sm font-medium text-alert">{error}</p>}
    </div>
  );
}

// One red copy group: click to open/close its pairs
function GroupRow({ group , defaultOpen}){
  const [open , setOpen ] = useState(defaultOpen);
  const [showAll , setShowAll] = useState(false);
  const shown = showAll ? group.pairs : group.pairs.slice(0,PAIR_PREVIEW);
  const hidden = group.pairs.length - PAIR_PREVIEW;
  const allNames = group.files.map((f) => f.label).join(", ");
  const names = group.files.slice(0,NAME_PREVIEW).map((f) => f.label).join(", ");
  const extraNames = group.files.length - NAME_PREVIEW;

  return(
    <div className="bg-surface rounded-2xl shadow-soft overflow-hidden">
      <button
        type = "button"
        onClick={() => setOpen(!open)}
        aria-expanded ={open}
        className="w-full text-left px-5 py-[18px] flex items-center gap-3.5"
      >
          <span className="w-2.5 h-2.5 rounded-full bg-alert shrink-0"  />
          <span className="flex-1 min-w-0 text-base font-semibold" title={allNames}>
            {names}
            {extraNames > 0 && (
              <span className="text-muted font-normal whitespace-nowrap"> + {extraNames} more</span>
            )}
          </span>
          <span className="text-lg font-bold text-alert">{group.highest}%</span>
          <img 
            src={chevronDown}
            alt=""
            className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`}
         />
      </button>

      {open && (
        <div className="px-3 pb-3 flex flex-col gap-1">
          {shown.map((p) => (
            <Link
              key = {p.id}
              to = {`/pair/${p.id}`}
              className="min-h-12 px-3 rounded-xl bg-white flex items-center justify-between gap-3 hover:bg-primary-light transition-colors"
            >
                <span className="text-[15px]">
                  {p.a} <span className="text-muted">↔</span> {p.b}
                </span>
                <span className="flex items-center gap-2.5 text-[15px] font-semibold text-alert">
                  {p.score}%
                  <img src={chevronRight} alt="" className="w-4 h-4" />
                </span>
            </Link>
          ))}

          {hidden > 0 && (
            <button
                type = "button"
                onClick={() => setShowAll(!showAll)}
                className="min-h-11 rounded-xl text-[15px] font-semibold text-primary hover:bg-primary-light transition-colors items-center justify-center"
            >
              {showAll ? "Show fewer" : `Show all ${group.pairs.length} pairs`}
            </button>
          )}
            
        </div>
      )}
    </div>
  )

}

// The green "files look original" row
function GreenRow({ clean }){
  const [open , setOpen] = useState(false);
  const [showAll , setShowAll] = useState(false);

  const shown = showAll ? clean : clean.slice(0, GREEN_PREVIEW);
  const more = clean.length - shown.length;

  return(
    <div className="bg-surface rounded-2xl shadow-soft overflow-hidden">
      <button
        type ="button"
        onClick={()=> setOpen(!open)}
        aria-expanded = {open}
        className="w-full text-left px-5 py-[18px] flex items-center gap-3.5"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-clear shrink-0"  />
        <span className="flex-1 text-base font-semibold">
          {clean.length} {clean.length === 1 ? "file looks" : "files look"} original
        </span>
        <img 
          src={chevronDown}
          alt=""
          className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`}  
        />
      </button>

      {open && (
        <div className="pl-11 pr-5 pb-4 flex flex-wrap gap-2">
          {shown.map((f)=> (
            <span key={f.id} className="px-3 py-1.5 rounded-full bg-white text-sm">
              {f.label} <span className="text-muted">{f.bestScore}%</span>
            </span>
          ))}
          {more > 0 && (
            <button
              type = "button"
              onClick={() => setShowAll(true)}
              className="px-1 py-1.5 text-sm font-semibold text-primary"
            >
              + {more} more
            </button>
          )}
        </div>
      )}
    </div>
  )
}

// Files that were not checked (not code, empty...)
function SkippedRow({ skipped }){
  const [open , setOpen] = useState(false);

  return(
    <div className="bg-surface rounded-2xl shadow-soft overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full text-left px-5 py-[18px] flex items-center gap-3.5"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-line shrink-0"/>
        <span className="flex-1 text-base font-semibold text-muted">
          {skipped.length} {skipped.length === 1 ? "file" : "files"} skipped
        </span>
        <img 
          src={chevronDown}
          alt=""
          className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <ul className="pl-11 pr-5 pb-4 flex flex-col gap-1.5">
          {skipped.map((f)=>(
            <li key={f._id} className="text-sm flex flex-wrap gap-x-2">
              <span className="font-mono break-all">{f.name}</span>
              <span className="text-muted">· {f.reason}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}



// Bar chart: how many pairs are in each 10% range
function ScoreChart({ bands , threshold}){
  const max = Math.max(...bands.map((b) => b.count));
  const summary = bands
    .map((b) => `${b.from} to ${b.from + 10}%: ${b.count}`)
    .join(", ");

    return(
      <section className="bg-surface rounded-2xl shadow-soft p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <h2 className="text-base font-semibold">Score spread</h2>
          <span className="text-sm text-muted">Number of pairs in each score range</span>
        </div>

        {/* The bars */}
        <div
          role="img"
          aria-label = {`Pairs in each score range: ${summary}`}
          className="relative h-44 mt-6 flex border-b border-line"
        >
          {bands.map((b)=> {
            const height = max === 0 ? 0 : (b.count/max)*100;
            const red = b.from + 10 > threshold;

            return(
              <div key={b.from} className="flex-1 px-0.5 sm:px-1 flex flex-col items-center gap-1">
                <span className="text-xs font-semibold text-muted">{b.count}</span>
                <div className="flex-1 w-full flex items-end">
                  <div
                    title = {`${b.from}-${b.from + 10}%: ${b.count} pairs`}
                    style = {{height : `${height}%`}}
                    className={`w-full rounded-t-md ${red ? "bg-alert" : "bg-clear"}`}
                  />
                </div>
              </div>
            );

          })}

          {/* Dashed threshold line */}
          <div 
            style={{left : `${threshold}%`}}
            className="absolute -top-6 bottom-0 border-l-2 border-dashed border-ink/50"
          >
            <span className={`absolute top-0 text-xs font-semibold whitespace-nowrap ${threshold > 85 ? "right-1.5" : "left-1.5"}`}>
              {threshold}%
            </span>
          </div>
        </div>

        {/* Score labels under the bars */}
        <div className="relative h-4 text-xs text-muted">
          {[0,20,40,60,80,100].map((n)=> (
              <span
                key = {n}
                style = {{left : `${n}%`}}
                className={`absolute ${n === 0 ? "" : n === 100 ? "-translate-x-full" : "-translate-x-1/2"}`}
              >
                {n}%
              </span>
          ))}
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
          <span className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-alert" /> At or above {threshold}%
          </span>
          <span className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-sm bg-clear" /> Below {threshold}%
          </span>
        </div>
      </section>
    )
}


// "Are you sure?" box for Delete
function DeleteDialog({name , onCancel , onConfirm}){
  const [deleting ,setDeleting] = useState(false);
  const [error ,setError]  = useState("");

  // Esc closes the box
  useEffect(() => {
    function onKey(e){
      if(e.key === "Escape"){
        onCancel();
      }
    }
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown",onKey);
    
  },[onCancel]);

  async function handleDelete(){
    setDeleting(true);
    setError("");
    try{
      await onConfirm();
    }
    catch(err){
      setError(err.response?.data?.message || "Couldn't delete report. Try again.");
      setDeleting(false);
    }
  }

  return(
    <div
            onClick={onCancel}
            className="fixed inset-0 z-50 bg-ink/40 flex items-center justify-center px-5"
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-title"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[420px] bg-surface rounded-[20px] p-6 flex flex-col gap-4 shadow-[0_20px_50px_rgba(31,33,64,0.25)]"
            >
                <div className="flex flex-col gap-1.5">
                    <h2 id="delete-title" className="text-xl font-bold">Delete "{name}"?</h2>
                    <p className="text-[15px] text-muted">
                        Its files and results will be removed. This can't be undone.
                    </p>
                </div>

                {error && <p className="text-sm font-medium text-alert">{error}</p>}

                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={deleting}
                        autoFocus
                        className="h-11 px-5 rounded-full border border-line text-ink text-[15px] font-semibold hover:bg-bg transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={deleting}
                        className="h-11 px-5 rounded-full bg-alert text-white text-[15px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
                    >
                        {deleting ? "Deleting..." : "Delete"}
                    </button>
                </div>
            </div>
        </div>
    
  );
}


export default function Report(){
  const { id } = useParams();  // the :id from the URL /c/:id
  const [report , setReport] = useState(null);
  const [error , setError] = useState("");
  const [confirmDelete , setConfirmDelete] = useState(false);
  const [downloading , setDownloading] = useState(false);
  const [pdfError , setPdfError] = useState("");
  const navigate = useNavigate();

  useEffect(()=>{
    async function load(){
      try{
        const res = await api.get(`/comparisons/${id}`);
        setReport(res.data);
      }
      catch(err){
        setError(err.response?.data?.message || "Couldn't load the report. Refresh to try again");
      }
    }
    load();
  },[id]);

  // Save a new threshold → the server sends back the new groups
  async function changeThreshold(value){
    const res = await api.patch(`/comparisons/${id}/threshold`, { threshold : value});
    setReport(res.data);
  }

  // Load jsPDF only when the button is clicked, then make the PDF
  async function downloadPdf(){
    setDownloading(true);
    setPdfError("");
    try{
      const { downloadReportPdf } = await import("../utils/reportPdf");
      downloadReportPdf(report);
    }
    catch{
      setPdfError("Couldn't make the PDF. Try again.");
    }
    finally{
      setDownloading(false);
    }
  }

  async function deleteComparison(){
    await api.delete(`/comparisons/${id}`);
    navigate("/", {replace : true});
  }

  // Still loading, or it failed
  if(error || !report){
    return(
      <div className="min-h-screen">
        <TopBar/>
        <main className="max-w-[1000px] mx-auto px-5 pt-7 flex flex-col gap-4">
          <Link to="/" className="self-start text-sm font-medium text-primary hover:text-primary-dark">
            ‹ Home
          </Link>
          {error ? <p className="text-alert font-medium">{error}</p> : <Spinner />}
        </main>
      </div>
    )
  }

  return(
    <div className="min-h-screen">
      <TopBar />

      <main className="max-w-[1000px] mx-auto px-5 pt-7 pb-14 flex flex-col gap-5">
        {/* Title + buttons */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1.5 min-w-0">
            <Link to="/" className="self-start text-sm font-medium text-primary hover:text-primary-dark">
                ‹ Home
            </Link>
            <h1 className="text-[28px] font-semibold tracking-tight">{report.name}</h1>
            <span className="text-[15px] text-muted">
              {LANGUAGE_NAMES[report.language]} · {report.fileCount} files · {shortDate(report.createdAt)}
            </span>
          </div>

          <div className="flex gap-2 pt-[22px]">
            <button
              type ="button"
              aria-label = "Download PDF"
              title = "Download PDF"
              onClick={downloadPdf}
              disabled={downloading}
              className="w-11 h-11 rounded-full border border-line bg-surface flex items-center justify-center hover:bg-primary-light transition-colors disabled:opacity-50"
            >
              <img src={downloadIcon} alt="" className="w-[18px] h-[18px]" />
            </button>

            <button
              type = "button"
              aria-label="Delete comparison"
              title = "Delete"
              onClick={() => setConfirmDelete(true)}
              className="w-11 h-11 rounded-full border border-line bg-surface flex items-center justify-center hover:bg-alert-light transition-colors"
            >
              <img src={trashIcon} alt="" className="w-[18px] h-[18px]"/>
            </button>
          </div>
        </div>

        {(downloading || pdfError) && (
          <p className={`-mt-2 text-sm ${pdfError ? "text-alert font-medium" : "text-muted"}`}>
            {pdfError || "Making PDF..."}
          </p>
        )}

        <ResultBanner report={report} onThreshold={changeThreshold} />

        {/* Red groups, then the green row */}
        <div className="flex flex-col gap-3">
          {report.groups.map((g,i) => (
            <GroupRow key={g.files[0].id} group={g} defaultOpen = {i ===0}/>
          ))}
          {report.clean.length > 0 && <GreenRow clean={report.clean} />}
          {report.skipped.length > 0 && <SkippedRow skipped={report.skipped} />}
        </div>

        <ScoreChart bands={report.bands} threshold={report.threshold} />

        <Link
          to = {`/c/${id}/pairs`}
          className="self-center text-[15px] font-semibold text-primary hover:text-primary-dark px-4 py-2.5"
        >
          {report.pairCount === 1 ? "See 1 pair" : `See all ${report.pairCount} pairs`} →
        </Link>
      </main>

      {confirmDelete && (
        <DeleteDialog  
          name = {report.name}
          onCancel={()=> setConfirmDelete(false)}
          onConfirm={deleteComparison}
        />
      )}
    </div>
  )
}