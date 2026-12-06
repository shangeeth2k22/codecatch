import { Link } from "react-router-dom";
import TopBar from "../components/TopBar";
import chevronLeft from "../assets/chevron-left.svg";
import chevronRightWhite from "../assets/chevron-right-white.svg";

// Fake data for now
const FAKE = {
    score : 87,
    threshold : 50,
    comparison : { id : "123", name : "Lab 3" },
    a : {
        label : "Kamal.cpp",
        code : `#include <iostream>
using namespace std;

int findMax(int arr[], int n) {
    int maxVal = arr[0];
    for (int i = 1; i < n; i++) {
        if (arr[i] > maxVal) {
            maxVal = arr[i];
        }
    }
    return maxVal;
}

int main() {
    int n;
    cin >> n;
    int arr[100];
    for (int i = 0; i < n; i++) {
        cin >> arr[i];
    }
    cout << "Max: " << findMax(arr, n) << endl;
    return 0;
}`
    },
    b : {
        label : "Nimal.cpp",
        code : `#include <iostream>
using namespace std;

// finds the biggest number
int getLargest(int nums[], int size) {
    int best = nums[0];
    for (int k = 1; k < size; k++) {
        if (nums[k] > best) {
            best = nums[k];
        }
    }
    return best;
}

int main() {
    int size;
    cout << "Enter size: ";
    cin >> size;
    int nums[100];
    for (int k = 0; k < size; k++) {
        cin >> nums[k];
    }
    cout << "Max: " << getLargest(nums, size) << endl;
    return 0;
}`
    },
    blocks : [
        { aStart : 4, aEnd : 12, bStart : 5, bEnd : 13 },
        { aStart : 14, aEnd : 16, bStart : 15, bEnd : 18 },
        { aStart : 17, aEnd : 23, bStart : 19, bEnd : 25 }
    ]
};

// Which block is this line in? (-1 = not in any block)
function findBlock(blocks, side, num){
    return blocks.findIndex((b) =>
        side === "a"
            ? num >= b.aStart && num <= b.aEnd
            : num >= b.bStart && num <= b.bEnd
    );
}

// One file: name on top, then every line with its number
function CodePanel({ file, side , blocks , active}){
    const lines = file.code.split(/\r?\n/);

    return(
        <section className="flex-[1_1_460px] min-w-0 bg-white rounded-2xl shadow-soft overflow-hidden">
            <div className="px-5 py-3.5 border-b border-line">
                <span className="text-[15px] font-semibold">{file.label}</span>
            </div>

            <div className="overflow-x-auto py-2 font-mono text-sm leading-6">
                <div className="w-max min-w-full">
                    {lines.map((text ,i) => {
                        const num = i + 1;
                        const block = findBlock(blocks,side,num);
                        const current = block !== -1 && block === active;

                        let bg= "bg-white";
                        if(current){
                            bg ="bg-match-strong";
                        }
                        else if(block !== -1){
                            bg ="bg-match";
                        }

                        return(
                            <div key={num} className={`flex ${bg}`}>
                                <span className={`w-[3px] shrink-0 ${current ? "bg-primary" : ""}`} />
                                <span className="w-12 shrink-0 pr-4 text-right text-muted select-none">
                                    {num}
                                </span>
                                <span className="whitespace-pre pr-5">{text}</span>
                            </div>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}

export default function SideBySide(){
    const data = FAKE;
    const active = 0;   // which match is selected
    const red = data.score >= data.threshold;

    return(
        <div className="min-h-screen">
            <TopBar />

            <main className="max-w-[1280px] mx-auto px-5 pt-7 pb-12 flex flex-col gap-5">
                {/* Back link + title + score */}
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div className="flex flex-col gap-1.5 min-w-0">
                        <Link
                            to = {`/c/${data.comparison.id}`}
                            className="self-start text-sm font-medium text-primary hover:text-primary-dark"
                        >
                            ‹ Report
                        </Link>
                        <h1 className="text-[28px] font-bold tracking-tight break-words">
                            {data.a.label} <span className="text-muted font-normal">↔</span> {data.b.label}
                        </h1>
                    </div>
                    <span className={`px-[18px] py-2 rounded-full text-xl font-bold ${red ? "bg-alert-light text-alert" : "bg-clear-light text-clear"}`}>
                        {data.score}% similar
                    </span>
                </div>

                {/* Match N of M + previous / Next */}
                <div className="self-center flex items-center gap-3.5 p-1.5 rounded-full bg-surface shadow-soft">
                    <button
                        type = "button"
                        aria-label = "Previous match"
                        className="w-11 h-11 rounded-full bg-white flex items-center justify-center hover:bg-primary-light transition-colors"
                    >
                        <img src={chevronLeft} alt="" className="w-4 h-4" />
                    </button>
                    <span className="min-w-[110px] text-center text-[15px] font-semibold">
                        Match {active+1} of {data.blocks.length}
                    </span>
                    <button
                        type="button"
                        aria-label = "Next match"
                        className="w-11 h-11 rounded-full bg-primary flex items-center justify-center hover:bg-primary-dark transition-colors"
                    >
                        <img src={chevronRightWhite} alt="" className="w-4 h-4" />
                    </button>
                </div>

                {/* Two files */}
                <div className="flex flex-wrap gap-4">
                    <CodePanel file={data.a} side="a" blocks={data.blocks} active={active}/>
                    <CodePanel file={data.b} side="b" blocks={data.blocks} active={active}/>
                </div>
            </main>
        </div>
    );
}