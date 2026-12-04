// Where the sparkles sit on the track (fixed spots, revealed as the fill grows)
const SPARKS = [
  { left: "10%", top: "32%", size: 4, delay: "0s" },
  { left: "18%", top: "62%", size: 3, delay: "0.6s" },
  { left: "30%", top: "40%", size: 4, delay: "1.2s" },
  { left: "39%", top: "68%", size: 3, delay: "0.3s" },
  { left: "52%", top: "30%", size: 4, delay: "1.8s" },
  { left: "61%", top: "60%", size: 3, delay: "0.9s" },
  { left: "71%", top: "36%", size: 4, delay: "1.5s" },
  { left: "82%", top: "64%", size: 3, delay: "0.4s" },
];

export default function ThresholdSlider({ id, value, onChange, min = 10, max = 100, step = 5 }) {
  // How far along the slider is: 0 at min, 1 at max
  const p = (value - min) / (max - min);

  // Hide the gradient to the right of the thumb (36px = thumb size)
  const clip = `inset(0 calc((100% - 36px) * ${1 - p}) 0 0 round 9999px)`;

  return (
    <div className="relative h-9">
      {/* Empty track (28px tall, 4px from the top so it's centred) */}
      <div className="absolute inset-x-0 top-1 h-7 rounded-full bg-[#E2E5F0]" />

      {/* Gradient fill + sparkles, cut off at the thumb */}
      <div
        className="absolute inset-x-0 top-1 h-7 rounded-full bg-linear-to-r from-[#4A63E7] to-[#A47CF8]"
        style={{ clipPath: clip }}
      >
        {SPARKS.map((s, i) => (
          <span
            key={i}
            className="cc-spark"
            style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }}
          />
        ))}
      </div>

      {/* The real slider: only its white thumb is visible */}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="cc-slider relative"
      />
    </div>
  );
}