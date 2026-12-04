import { useState } from "react";
import { Link } from "react-router-dom";
import TopBar from "../components/TopBar";
import uploadIcon from "../assets/upload.svg";
import checkIcon from "../assets/check.svg";
import closeIcon from "../assets/close.svg";
import plusPurpleIcon from "../assets/plus-purple.svg";

export default function NewComparison() {
    const [threshold , setThreshold] = useState(50);
    const [showStarter , setShowStarter] = useState(false);

    return(
        <div className="min-h-screen">
            <TopBar />

            <main className="max-w-[1120px] mx-auto px-6 pt-8 pb-14 flex flex-col gap-6">
                {/* Back link + title */}
                <div className="flex flex-col gap-1.5">
                    <Link to="/" className="self-start text-sm font-medium text-primary hover:text-primary-dark">
                        ‹ Home
                    </Link>
                    <h1 className="text-[32px] font-bold tracking-tight">New comparison</h1>
                </div>

                {/* The 2 boxes */}
                <div className="flex flex-wrap items-stretch gap-6">
                    {/* Left : name + drop zone + chip */}
                    <div className="flex-[999_1_520px] min-w-0 bg-surface rounded-[20px] shadow-soft p-6 flex flex-col gap-5">
                        <div className="flex flex-col gap-2">
                            <label htmlFor="nc-name" className="text-[15px] font-medium">Name</label>
                            <input
                                id="nc-name" 
                                type="text"
                                placeholder="CO3265 Lab 3"
                                className="h-12 px-4 rounded-xl border border-line bg-white focus:outline-none focus:border-primary"
                                />
                        </div>

                        {/* Drop zone */}
                        <div className="border-2 border-dashed border-[#B9A7F5] rounded-[20px] bg-white px-5 py-10 flex flex-col items-center gap-3 text-center">
                            <span className="w-[60px] h-[60px] rounded-[18px] bg-primary-light flex items-center justify-center">
                                <img src={uploadIcon} alt="" className="w-7 h-7" />
                            </span>
                            <span className="text-lg font-semibold">Drop your ZIP or code files</span>
                            <button
                                type = "button"
                                className="h-11 px-6 rounded-full border border-line bg-surface text-primary text-[15px] font-semibold hover:bg-primary-light transition-colors"
                            >
                                Browse
                            </button>
                            <span className="text-[13px] text-muted">C++ · Java · Python</span>
                        </div>

                        {/* "Files ready" chip */}
                        <div className="flex items-center gap-3.5 px-4 py-3.5 rounded-2xl bg-white border border-line">
                            <span className="w-10 h-10 rounded-xl bg-clear-light flex items-center justify-center shrink-0">
                                <img src={checkIcon} alt="" className="w-5 h-5" />
                            </span>
                            <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                                <span className="text-[15px] font-semibold">45 C++ files ready</span>
                                <span className="text-[13px] text-muted truncate">
                                    lab3_submissions.zip · 2 non-code files skipped
                                </span>
                            </div>
                            <button
                                type="button"
                                aria-label = "Remove files"
                                className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-bg transition-colors"
                            >
                                <img src={closeIcon} alt="" className="w-4 h-4"/>
                            </button>
                        </div>
                    </div>

                    <div className="flex-[1_1_320px] min-w-0 bg-surface rounded-[20px] shadow-soft p-6 flex flex-col gap-[22px]">
                        <div className="flex flex-col gap-3">
                            <label htmlFor="nc-threshold" className="text-[15px] font-medium">
                                Alert me when similar
                            </label>
                            <div className="flex items-baseline gap-1">
                                <span className="text-[40px] font-bold text-primary leading-none">{threshold}</span>
                                <span className="text-xl font-semibold text-primary">%</span>
                                <span className="text-[15px] text-muted ml-1.5">or more</span>
                            </div>
                            <input 
                                id = "nc-threshold"
                                type="range"
                                min = "10"
                                max = "100"
                                step = "5"
                                value = {threshold}
                                onChange={(e) => setThreshold(Number(e.target.value))}
                                className="w-full h-7 accent-primary cursor-pointer"
                            />
                            <div className="flex justify-between text-[13px] text-muted">
                                <span>Strict</span>
                                <span>Relaxed</span>
                            </div>
                        </div>

                            <div className="h-px bg-line"/>

                            <button
                                type = "button"
                                onClick={() => setShowStarter(!showStarter)}
                                aria-expanded={showStarter}
                                className="self-start min-h-11 flex items-center gap-2 text-primary text-[15px] font-semibold hover:text-primary-dark"
                            >
                                <img src={plusPurpleIcon} alt="" className="w-4 h-4" />
                                Add starter code (optional)
                            </button>

                            {showStarter && (
                                <textarea 
                                    aria-label= "Starter code"
                                    rows={4}
                                    placeholder="Paste template code to ignore"
                                    className="px-4 py-3 rounded-xl border border-line bg-white font-mono text-sm leading-[22px] resize-y focus:outline-none focus:border-primary"
                                />
                            )}

                            <button
                                type ="button"
                                className="mt-auto h-[54px] rounded-full bg-primary hover:bg-primary-dark text-white text-[17px] font-bold shadow-[0_10px_24px_rgba(107,70,229,0.30)] transition-colors"
                            >
                                Compare
                            </button>
                        
                    </div>
                </div>
            </main>
        </div>
    )
}