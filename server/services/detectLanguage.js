const EXTENSIONS = {
    ".cpp" : "cpp",
    ".cc" : "cpp",
    ".h" : "cpp",
    ".hpp" : "cpp",
    ".java" : "java",
    ".python" : "python"
};

export function getLanguage(fileName){
    const dot = fileName.lastIndexOf(".");
    if( dot === -1){
        return null;
    }
    const ext = fileName.slice(dot).toLowerCase();
    return EXTENSIONS[ext] || null;
}