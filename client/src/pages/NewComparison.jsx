import { useRef , useState } from "react";
import api from "../api/client";
import { LANGUAGE_NAMES } from "../utils/language";
import { Link , useNavigate } from "react-router-dom";
import TopBar from "../components/TopBar";
import uploadIcon from "../assets/upload.svg";
import checkIcon from "../assets/check.svg";
import closeIcon from "../assets/close.svg";
import plusPurpleIcon from "../assets/plus-purple.svg";
import ThresholdSlider from "../components/ThresholdSlider";

const ACCEPT = ".zip,.cpp,.cc,.h,.hpp,.java,.py";

const MAX_UPLOAD = 4 * 1024 * 1024; // 4 MB, same as the server

// " · 2 non-code files skipped" (or nothing)
function skippedNote(skipped){
    if(skipped.length === 0){
        return "";
    }
    return ` · ${skipped.length} non-code ${skipped.length === 1 ? "file" : "files"} skipped`;
}

export default function NewComparison() {
    const [threshold , setThreshold] = useState(50);
    const [showStarter , setShowStarter] = useState(false);
    const fileInputRef = useRef(null);
    const [draft , setDraft] = useState(null);
    const [uploading , setUploading] = useState(false);
    const [uploadError, setUploadError] =useState("");
    const [dragging , setDragging] = useState(false);
    const navigate = useNavigate();
    const [name , setName] = useState("");
    const [nameError , setNameError] = useState("");
    const [starterCode , setStarterCode] = useState("");
    const [comparing , setComparing] = useState(false);
    const [compareError , setCompareError] = useState("");

    async function uploadFiles(fileList){
        const files = Array.from(fileList);
        if(files.length === 0){
            return;
        }

        // Check the size here first: on Vercel, anything over 4.5 MB never reaches our server
        const total = files.reduce((sum, f) => sum + f.size, 0);
        if(total > MAX_UPLOAD){
            setUploadError("Upload is too big (max 4 MB in total)");
            return;
        }

        const formData = new FormData();
        files.forEach((f) => formData.append("files",f));

        setUploading(true);
        setUploadError("");

        try{
            const res = await api.post("/comparisons/upload", formData);
            setDraft({
                ...res.data,
                source : files.length === 1 ? files[0].name : `${files.length} files`,
            });

        }
        catch(err){
            setUploadError(err.response?.data?.message || "Upload failed. Try again.")
        }
        finally{
            setUploading(false);
        }
    }

    function handlePick(e){
        uploadFiles(e.target.files);
        e.target.value = "";
    }

    function handleDragOver(e){
        e.preventDefault(); // without this, the browser won't allow a drop
        setDragging(true);
    }

    function handleDragLeave(e){
        // ignore "leaving" onto a child (the icon, the button...)
        if(!e.currentTarget.contains(e.relatedTarget)){
            setDragging(false);
        }
    }

    function handleDrop(e){
        e.preventDefault(); // stop the browser opening the file
        setDragging(false);
        if(!uploading){
            uploadFiles(e.dataTransfer.files);
        }
    }

    async function removeDraft() {
        const id = draft.id;
        setDraft(null);
        try{
            await api.delete(`/comparisons/${id}`);
        }
        catch{
            // ignore: the 1-hour auto-delete cleans it up anyway
        }
    }

    async function handleCompare(){
        setNameError("");
        setCompareError("");

        //Check before asking the server
        let ok = true;
        if(name.trim() === ""){
            setNameError("Give this comparison a name");
            ok = false;
        }

        if(!draft){
            setUploadError("Upload your files first");
            ok = false;
        }
        if(!ok){
            return;
        }

        //Run the comparison
        setComparing(true);
        try{
            const res = await api.post(`/comparisons/${draft.id}/run` , {
                name : name.trim(),
                threshold,
                starterCode : showStarter ? starterCode : ""
            });

            navigate(`/c/${res.data.id}` , { replace : true});
        }
        catch(err){
            setCompareError(err.response?.data?.message || "Compare failed. Try again.");
        }
        finally{
            setComparing(false);
        }
    }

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
                                maxLength={80}
                                value = {name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    setNameError("");
                                }}
                                className="h-12 px-4 rounded-xl border border-line bg-white focus:outline-none focus:border-primary"
                            />
                            {nameError && <p className="text-sm text-alert font-medium">{nameError}</p>}
                        </div>

                        {/* Drop zone: only while there's no draft */}
                        {!draft && (
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop = {handleDrop}
                                className={`border-2 border-dashed rounded-[20px] px-5 py-10 flex flex-col items-center gap-3 text-center transition-colors ${
                                    dragging ? "border-primary bg-primary-light" : "border-[#B9A7F5] bg-white"
                                }`}
                            >
                                <span className="w-[60px] h-[60px] rounded-[18px] bg-primary-light flex items-center justify-center">
                                    <img src={uploadIcon} alt="" className="w-7 h-7" />
                                </span>
                                <span className="text-lg font-semibold">
                                    {uploading ? (
                                        "Uploading..."
                                    ) : (
                                        <>
                                            <span className="md:hidden">Choose your ZIP or code files</span>
                                            <span className="hidden md:inline">Drop your ZIP or code files</span>
                                        </>
                                    )}
                                </span>
                                <button
                                    type ="button"
                                    onClick={() => fileInputRef.current.click()}
                                    disabled = {uploading}
                                    className="h-11 px-6 rounded-full border border-line bg-surface text-primary text-[15px] font-semibold hover:bg-primary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Browse
                                </button>
                                <span className="text-[13px] text-muted">C++ · Java · Python · max 4 MB</span>

                                {/* The real file picker : hidden, opened by Browse*/}
                                <input
                                    ref = {fileInputRef} 
                                    type="file"
                                    multiple
                                    accept = {ACCEPT}
                                    onChange={handlePick}
                                    className="hidden"
                                />
                            </div>
                        )}

                        {uploadError && <p className="text-sm text-alert font-medium">{uploadError}</p>}

                        {/* "Files ready" chip : only after an upload */}
                        {draft && (
                            <div className="flex items-center gap-3.5 px-4 py-3.5 rounded-2xl bg-white border border-line">
                                <span className="w-10 h-10 rounded-xl bg-clear-light flex items-center justify-center shrink-0">
                                    <img src={checkIcon} alt="" className="w-5 h-5" />
                                </span>
                                <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                                    <span className="text-[15px] font-semibold">
                                        {draft.fileCount} {LANGUAGE_NAMES[draft.language]} files ready
                                    </span>
                                    <span className="text-[13px] text-muted truncate">
                                        {draft.source}{skippedNote(draft.skipped)}
                                    </span>
                                </div>
                                <button
                                    type ="button"
                                    onClick={removeDraft}
                                    aria-label = "Remove files"
                                    className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-bg transition-colors"
                                >
                                    <img src={closeIcon} alt="" className="w-4 h-4"/>
                                </button>
                            </div>
                        )}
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
                            <ThresholdSlider id="nc-threshold" value={threshold} onChange={setThreshold} />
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
                                <img src={plusPurpleIcon} alt="" className={`w-4 h-4 transition-transform ${showStarter ? "rotate-45" :""}`}  />
                                Add starter code (optional)
                            </button>

                            {showStarter && (
                                <textarea 
                                    aria-label= "Starter code"
                                    rows={4}
                                    value = {starterCode}
                                    onChange={(e) => setStarterCode(e.target.value)}
                                    placeholder="Paste template code to ignore"
                                    className="px-4 py-3 rounded-xl border border-line bg-white font-mono text-sm leading-[22px] resize-y focus:outline-none focus:border-primary"
                                />
                            )}

                            <div className="mt-auto flex flex-col gap-3">
                                {compareError && <p className="text-sm text-alert font-medium">{compareError}</p>}
                                <button
                                    type = "button"
                                    onClick={handleCompare}
                                    disabled ={comparing}
                                    className="h-[54px] rounded-full bg-primary hover:bg-primary-dark text-white text-[17px] font-bold shadow-[0_10px_24px_rgba(107,70,229,0.30)] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                                >
                                    {comparing ? "Comparing..." : "Compare" }
                                </button>
                            </div>
                        
                    </div>
                </div>
            </main>
        </div>
    )
}