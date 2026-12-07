// A spinning ring + text. role="status" lets screen readers say "Loading..."
export default function Spinner({text = "Loading..."}){
    return(
        <div role="status" className="py-10 flex items-center justify-center gap-3 text-muted">
            <span className="w-5 h-5 rounded-full border-2 border-primary-light border-t-primary animate-spin motion-reduce:animate-none"/>
            <span className="text-sm font-medium">{text}</span>
        </div>
    );
}
