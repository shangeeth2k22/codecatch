import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import TopBar from "../components/TopBar";
import chevronLeft from "../assets/chevron-left.svg";
import chevronRightWhite from "../assets/chevron-right-white.svg";
import api from "../api/client";

//Is this line inside block b?
function inBlock( b, side, num){
    return side === "a"
            ? num >= b.aStart && num <= b.aEnd
            : num >= b.bStart && num <= b.bEnd

}

// Which block is this line in? (-1 = not in any block)
function findBlock(blocks,side,num){
    return blocks.findIndex((b) => inBlock(b,side,num));
}

// One file: name on top, then every line with its number
function CodePanel({ file, side , blocks , active}){
    const lines = file.code.split(/\r?\n/);

    return(
        <section className="flex-[1_1_460px] min-w-0 bg-white rounded-2xl shadow-soft overflow-hidden">
            <div className="px-5 py-3.5 border-b border-line">
                <span className="text-[15px] font-semibold">{file.label}</span>
            </div>

            <div className="overflow-x-auto py-2 font-mono text-sm leading-6 [font-variant-ligatures:none]">
                <div className="w-max min-w-full">
                    {lines.map((text ,i) => {
                        const num = i + 1;
                        const block = findBlock(blocks,side,num);
                        const current = blocks.length > 0 && inBlock(blocks[active] , side , num);

                        let bg= "bg-white";
                        if(current){
                            bg ="bg-match-strong";
                        }
                        else if(block !== -1){
                            bg ="bg-match";
                        }

                        return(
                            <div key={num} id={`${side}-${num}`} className={`flex ${bg}`}>
                                <span className={`w-[3px] shrink-0 ${current ? "bg-primary" : ""}`} />
                                <span className="w-12 shrink-0 pr-4 text-right text-muted select-none">
                                    {num}
                                </span>
                                <span className="whitespace-pre pr-5">{text}</span>
                            </div>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}

// Phone: only the lines of the selected match, from one file
function MatchCard({ file, start, end }){
    const lines = file.code.split(/\r?\n/).slice(start - 1, end);

    return(
        <section className="bg-white rounded-2xl shadow-soft overflow-hidden">
            <div className="px-4 py-3 border-b border-line flex justify-between gap-2 text-sm">
                <span className="font-semibold truncate">{file.label}</span>
                <span className="text-muted shrink-0">lines {start}–{end}</span>
            </div>

            <div className="overflow-x-auto bg-match py-1.5 font-mono text-[13px] leading-[22px] [font-variant-ligatures:none]">
                <div className="w-max min-w-full">
                    {lines.map((text, i) => {
                        const num = start + i;

                        return(
                            <div key={num} className="flex">
                                <span className="w-9 shrink-0 pr-3 text-right text-muted select-none">
                                    {num}
                                </span>
                                <span className="whitespace-pre pr-4">{text}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export default function SideBySide(){
    const { id } = useParams();
    const [data , setData] = useState(null);
    const [error , setError] = useState("");
    const [active , setActive] = useState(0);

    // Load the pair (both files + matching blocks)
    useEffect(() => {
        let ignore = false;

        async function load(){
            try{
                const res = await api.get(`/pairs/${id}`);
                if(!ignore){
                    setData(res.data);
                    setActive(0);
                    setError("");
                }
            }
            catch(err){
                if(!ignore){
                    setError(err.response?.data?.message || "Couldn't load this pair. Refresh to try again.")
                }
            }
        }
        load();

        return ()=> { ignore = true;};
    },[id]);

    // Still loading, or it failed
    if(error || !data){
        return(
            <div className="min-h-screen">
                <TopBar />

                <main className="max-w-[1280px] mx-auto px-5 pt-7 flex flex-col gap-4">
                    <Link to="/" className="self-start text-sm font-medium text-primary hover:text-primary-dark">
                        ‹ Home
                    </Link>
                    <p className={error ? "text-alert font-medium" : "text-muted"}>
                        {error || "Loading..."}
                    </p>
                </main>
            </div>
        );
    }

    const total = data.blocks.length;
    const red = data.score >= data.threshold;
    const match = data.blocks[active];

    // Select match n, then scroll so its first line is in the middle of the screen
    function goTo(n){
        setActive(n);
        document
            .getElementById(`a-${data.blocks[n].aStart}`)
            ?.scrollIntoView({ behavior : "smooth", block : "center" });
    }

    // After the last match, Next goes back to the first (and Previous the other way)
    function next(){
        goTo((active + 1) % total);
    }

    function previous(){
        goTo((active - 1 + total) % total);
    }

    return(
        <div className="min-h-screen">
            <TopBar />

            <main className="max-w-[1280px] mx-auto px-5 pt-7 pb-12 flex flex-col gap-5">
                {/* Back link + title + score */}
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="flex flex-col gap-1.5 min-w-0">
                        <Link
                            to = {`/c/${data.comparison.id}`}
                            className="self-start text-sm font-medium text-primary hover:text-primary-dark"
                        >
                            ‹ Report
                        </Link>
                        <h1 className="text-[28px] font-bold tracking-tight break-words">
                            {data.a.label} <span className="text-muted font-normal">↔</span> {data.b.label}
                        </h1>
                    </div>
                    <span className={`px-[18px] py-2 rounded-full text-xl font-bold ${red ? "bg-alert-light text-alert" : "bg-clear-light text-clear"}`}>
                        {data.score}% similar
                    </span>
                </div>

                {/* Match N of M + previous / Next */}
                { total === 0 ? (
                    <p className="self-center text-[15px] text-muted">No matching lines in these two files.</p>
                ) : (
                    <div className="self-center flex items-center gap-3.5 p-1.5 rounded-full bg-surface shadow-soft">
                        <button
                            type = "button"
                            onClick={previous}
                            aria-label = "Previous match"
                            className="w-11 h-11 rounded-full bg-white flex items-center justify-center hover:bg-primary-light transition-colors"
                        >
                            <img src={chevronLeft} alt="" className="w-4 h-4" />
                        </button>
                        <span className="min-w-[110px] text-center text-[15px] font-semibold">
                             Match {active+1} of {total}
                        </span>
                        <button
                            type="button"
                            onClick={next}
                            aria-label = "Next match"
                            className="w-11 h-11 rounded-full bg-primary flex items-center justify-center hover:bg-primary-dark transition-colors"
                        >
                            <img src={chevronRightWhite} alt="" className="w-4 h-4" />
                        </button>
                    </div>
                )}
                

                {/* Two files */}
                <div className={`${total > 0 ? "hidden md:flex" : "flex"} flex-wrap gap-4`}>
                    <CodePanel file={data.a} side="a" blocks={data.blocks} active={active}/>
                    <CodePanel file={data.b} side="b" blocks={data.blocks} active={active}/>
                </div>

                {/* Phone: only the selected match from both files */}
                {total > 0 && (
                    <div className="flex md:hidden flex-col gap-3">
                        <MatchCard file={data.a} start={match.aStart} end={match.aEnd} />
                        <MatchCard file={data.b} start={match.bStart} end={match.bEnd} />
                        <p className="text-center text-[13px] text-muted">Tap › to see the next match</p>
                    </div>
                )}
            </main>
        </div>
    );
}