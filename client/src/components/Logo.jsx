import icon from "../assets/codecatch-icon.svg";

export default function Logo(){
    return(
        <div className="flex items-center gap-3">
            <img src={icon} alt="" className="w-11 h-11" />
            <span className="text-[26px] font-bold tracking-tight">
                Code<span className="text-primary">Catch</span>
            </span>
        </div>
    );
}