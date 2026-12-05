import { useState } from "react";
import { Link, useParams } from "react-router-dom";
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

// Fake report
const FAKE = {
    name : "CO3265 Lab 3",
    language : "cpp",
    fileCount : 10,
    pairCount : 45,
    threshold : 50,
    createdAt : "2026-11-27",
    copiedCount : 5,
    groups : [
        {
            highest : 87,
            files : [{ id : "f1", label : "Kamal" }, { id : "f2", label : "Nimal" }, { id : "f3", label : "Saman" }],
            pairs : [
                { id : "p1", a : "Kamal", b : "Nimal", score : 87 },
                { id : "p2", a : "Nimal", b : "Saman", score : 85 },
                { id : "p3", a : "Kamal", b : "Saman", score : 82 }
            ]
        },
        {
            highest : 64,
            files : [{ id : "f4", label : "Ruwan" }, { id : "f5", label : "Amal" }],
            pairs : [{ id : "p4", a : "Ruwan", b : "Amal", score : 64 }]
        }
    ],
    clean : [
        { id : "f6", label : "Sunil", bestScore : 41 },
        { id : "f7", label : "Tharindu", bestScore : 38 },
        { id : "f8", label : "Kasun", bestScore : 34 },
        { id : "f9", label : "Dilan", bestScore : 34 },
        { id : "f10", label : "Nuwan", bestScore : 21 }
    ]
};

const GREEN_PREVIEW = 8;

// Big red or green box at the top
function ResultBanner({report}){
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

      <button
        type = "button"
        className="h-10 px-4 rounded-full bg-white text-ink text-sm font-semibold flex items-center gap-2"
      >
        Threshold {report.threshold}%
        <img src={editIcon} alt="" className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

// One red copy group: click to open/close its pairs
function GroupRow({ group , defaultOpen}){
  const [open , setOpen ] = useState(defaultOpen);
  const names = group.files.map((f) => f.label).join(", ");

  return(
    <div className="bg-surface rounded-2xl shadow-soft overflow-hidden">
      <button
        type = "button"
        onClick={() => setOpen(!open)}
        aria-expanded ={open}
        className="w-full text-left px-5 py-[18px] flex items-center gap-3.5"
      >
          <span className="w-2.5 h-2.5 rounded-full bg-alert shrink-0"  />
          <span className="flex-1 min-w-0 text-base font-semibold">{names}</span>
          <span className="text-lg font-bold text-alert">{group.highest}%</span>
          <img 
            src={chevronDown}
            alt=""
            className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`}
         />
      </button>

      {open && (
        <div className="px-3 pb-3 flex flex-col gap-1">
          {group.pairs.map((p) => (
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

export default function Report(){
  const { id } = useParams();  // the :id from the URL /c/:id
  const report = FAKE;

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
              className="w-11 h-11 rounded-full border border-line bg-surface flex items-center justify-center hover:bg-primary-light transition-colors"
            >
              <img src={downloadIcon} alt="" className="w-[18px] h-[18px]" />
            </button>

            <button
              type = "button"
              aria-label="Delete comparison"
              title = "Delete"
              className="w-11 h-11 rounded-full border border-line bg-surface flex items-center justify-center hover:bg-alert-light transition-colors"
            >
              <img src={trashIcon} alt="" className="w-[18px] h-[18px]"/>
            </button>
          </div>
        </div>

        <ResultBanner report={report} />

        {/* Red groups, then the green row */}
        <div className="flex flex-col gap-3">
          {report.groups.map((g,i) => (
            <GroupRow key={g.files[0].id} group={g} defaultOpen = {i ===0}/>
          ))}
          {report.clean.length > 0 && <GreenRow clean={report.clean} />}
        </div>

        <Link
          to = {`/c/${id}/pairs`}
          className="self-center text-[15px] font-semibold text-primary hover:text-primary-dark px-4 py-2.5"
        >
          See all {report.pairCount} pairs →
        </Link>
      </main>
    </div>
  )
}