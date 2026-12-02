export function addLabels(files){
    // files: [{ path: "Kamal/main.cpp", ... }] → same files, each with a label
    const perFolder = new Map();
    for(const f of files){
        const folder = getFolder(f.path);
        perFolder.set(folder, (perFolder.get(folder) || 0) + 1);
    }

    //2. pick a label, then add (1),(2) to repeats
    const used = new Map();
    return files.map((f)=>{
        const folder = getFolder(f.path);
        let label = folder && perFolder.get(folder) === 1 ? lastPart(folder) : lastPart(f.path);

        if(!used.has(label)){
            used.set(label, 0);
        }
        else{
            const n = used.get(label) + 1;
            used.set(label,n);
            label = `${label} (${n})`;
        }

        return {...f, label};
    });
}

// "Lab3/Kamal/main.cpp" → "Lab3/Kamal/" → "Lab3/Kamal"
function getFolder(path){
    const slash = path.lastIndexOf("/");
    return slash === -1 ? "" : path.slice(0,slash);
}

// "Lab3/Kamal" → "Kamal"
function lastPart(path) {
    return path.split("/").pop();
}