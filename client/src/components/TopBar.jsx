import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "./Logo";

export default function TopBar() {
    const { logout } = useAuth();

    return(
        <header className="bg-surface border-b border-line">
            <div className="max-w-[1280px] mx-auto px-6 min-h-[68px] flex items-center justify-between gap-3">
                <Link to="/">
                    <Logo small />
                </Link>
                <button
                    onClick={logout}
                    className="h-10 px-[18px] rounded-full border border-line text-primary text-sm font-semibold hover:bg-primary-light transition-colors"
                >
                    Log out
                </button>
            </div>
        </header>
    )
}