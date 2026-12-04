import icon from "../assets/codecatch-icon.svg";

export default function Logo({ small = false }){
    return(
        <div className = {` flex items-center ${small ? "gap-2.5" : "gap-3"}`} >
            <img src={icon} alt="" className={small ? "w-8 h-8" : "w-11 h-11"} />
            <span className={`${small ? "text-[19px]" : "text-[26px]"} font-bold tracking-tight`}>
                Code<span className="text-primary">Catch</span>
            </span>
        </div>
    );
}