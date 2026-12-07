import { Link } from "react-router-dom";
import Logo from "../components/Logo";

// Each section of the policy: a heading + a few short points
const SECTIONS = [
    {
        title : "What we store",
        points : [
            "Your account: your name, your email and your password. The password is saved only as a scrambled hash (bcrypt), never as plain text.",
            "If you use Continue with Google, we only get your name and email from Google. We never see your Google password.",
            "The code files you upload, the comparisons you run and their similarity results.",
        ],
    },
    {
        title : "How we use it",
        points : [
            "Only to log you in and to compare your files and show you the results.",
            "Only you can see your comparisons. We do not sell or share your data, and there are no ads or tracking cookies.",
        ],
    },
    {
        title : "How long we keep it",
        points : [
            "Files you upload but never compare are deleted automatically after 1 hour.",
            "When you delete a comparison, its files and results are deleted too.",
            "Your login token is kept in your browser and stops working after 1 day.",
        ],
    },
    {
        title : "Where it is kept",
        points : [
            "The website and server run on Vercel. The data is kept in a MongoDB Atlas database.",
        ],
    },
    {
        title : "Contact",
        points : [
            "To delete your account or ask a question, email baskaranshangeeth@gmail.com.",
        ],
    },
];

export default function Privacy(){
    return(
        <div className="min-h-screen px-5 py-10 flex flex-col items-center gap-8">
            <Link to="/" aria-label="CodeCatch home">
                <Logo />
            </Link>

            <div className="w-full max-w-[720px] bg-surface rounded-3xl shadow-soft p-6 sm:p-10 flex flex-col gap-8">
                <div className="flex flex-col gap-2">
                    <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight">Privacy policy</h1>
                    <p className="text-sm text-muted">Last updated: 7 December 2026</p>
                    <p className="text-[15px] text-muted leading-relaxed">
                        CodeCatch is a student project that checks code files for copying. This page explains what we keep and why.
                    </p>
                </div>

                {SECTIONS.map((s) => (
                    <section key={s.title} className="flex flex-col gap-3">
                        <h2 className="text-lg font-semibold">{s.title}</h2>
                        <ul className="list-disc pl-5 flex flex-col gap-2 text-[15px] leading-relaxed">
                            {s.points.map((p) => (
                                <li key={p}>{p}</li>
                            ))}
                        </ul>
                    </section>
                ))}

                <Link to="/login" className="self-start text-[15px] font-semibold text-primary hover:text-primary-dark">
                    ‹ Back to CodeCatch
                </Link>
            </div>
        </div>
    );
}