import { useAuth } from "../context/AuthContext";
import TopBar from "../components/TopBar";
import { Link } from "react-router-dom";
import plusIcon from "../assets/plus.svg";
import arrowIcon from "../assets/arrow-right.svg";
import alertIcon from "../assets/alert.svg";
import checkIcon from "../assets/check-circle.svg";

const fakeComparisons = [
    { _id: "1", name: "CO3265 Lab 3", language: "cpp", fileCount: 45, redGroupCount: 2, createdAt: "2026-11-27" },
    { _id: "2", name: "CO3201 Assignment 2", language: "java", fileCount: 38, redGroupCount: 1, createdAt: "2026-11-20" },
    { _id: "3", name: "Python Lab 5", language: "python", fileCount: 52, redGroupCount: 0, createdAt: "2026-11-12" },
];

const LANGUAGE_NAMES = {
    cpp : "C++",
    java : "Java",
    python : "Python"
};

// "2026-11-27" -> "27 Nov"
function shortDate(date){
    return new Date(date).toLocaleDateString("en-GB" , { day : "numeric" , month : "short"});
}

// One card in the "Recent" grid
function ComparisonCard({c}) {
    const hasGroups = c.redGroupCount > 0;

    let badgeText = "All clear";
    if(hasGroups){
        badgeText = c.redGroupCount === 1 ? "1 group" : `${c.redGroupCount} groups`;
    }

    return(
        <Link
            to={`/c/${c._id}`}
            className="bg-surface rounded-2xl shadow-soft p-5 flex flex-col gap-3.5 hover:-translate-y-0.5 transition-transform"
        >
            <div className="flex flex-col gap-1">
                <span className="text-[17px] font-semibold">{c.name}</span>
                <span className="text-sm text-muted">
                    {LANGUAGE_NAMES[c.language]} · {c.fileCount} files · {shortDate(c.createdAt)}
                </span> 
            </div>
            <span
                className={`self-start inline-flex items-center gap-1.5 text-sm font-semibold ${
                    hasGroups ? "text-alert" : "text-clear"
                }`}
            >
                <img src={hasGroups ? alertIcon : checkIcon} alt="" className="w-4 h-4" />
                {badgeText}
            </span>
        </Link>
    );
   
}

export default function Home(){
    const { user } = useAuth();
    const firstName = user.name.split(" ")[0];

    return(
        <div className="min-h-screen">
            <TopBar />

            <main className="max-w-[1120px] mx-auto px-6 pt-10 pb-14 flex flex-col gap-8">
                {/* Greeting + big button*/}
                <div className="flex flex-wrap items-center gap-6">
                    <div className="flex-[1_1_380px] flex flex-col gap-2">
                        <span className="text-[17px] text-muted">Hi {firstName},</span>
                        <h1 className="text-4xl font-bold tracking-tight leading-tight">
                            Ready to catch some copies?
                        </h1>
                    </div>

                    <Link
                        to = "/new"
                        className="flex-[1_1_420px] rounded-[20px] bg-primary hover:bg-primary-dark text-white px-7 py-[26px] flex items-center gap-[18px] shadow-[0_10px_24px_rgba(107,70,229,0.30)] transition-colors"
                    >
                        <span className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                           <img src={plusIcon}  alt="" className = "w-6 h-6" />
                        </span>
                        <span className="flex-1 text-xl font-bold ">New comparison</span>
                        <img src={arrowIcon} alt="" className="w-5 h-5" />
                    </Link>
                </div>

                {/* Recent cards*/}
                <section className="flex flex-col gap-4">
                    <h2 className="text-xl font-semibold">Recent</h2>
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-5">
                        {fakeComparisons.map((c) => (
                            <ComparisonCard key={c._id} c={c}  />
                        ))}
                    </div>
                </section>
            </main>
        </div>
    )
}