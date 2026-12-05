// "2026-11-27" -> "27 Nov"
export function shortDate(date){
    return new Date(date).toLocaleDateString("en-GB", { day: "numeric" , month : "short"});
}