import { CheckCircle2 } from "lucide-react";

type Props = {
  progress: number; // 0..1
  status: "idle" | "active" | "success" | "error";
  instruction: string;
  subtext?: string;
  stepIndex: number;
  totalSteps: number;
};

export function FaceCircleOverlay({ progress, status, instruction, subtext, stepIndex, totalSteps }: Props) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const dash = circumference * Math.min(Math.max(progress, 0), 1);

  const ringColor =
    status === "success" ? "hsl(var(--primary))" :
    status === "error" ? "hsl(var(--destructive))" :
    "hsl(var(--primary))";

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col">
      {/* SVG mask + ring */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <defs>
          <mask id="hole">
            <rect width="100" height="100" fill="white" />
            <circle cx="50" cy="48" r={radius} fill="black" />
          </mask>
        </defs>
        <rect width="100" height="100" fill="hsl(var(--background))" fillOpacity="0.78" mask="url(#hole)" />
        {/* base ring */}
        <circle cx="50" cy="48" r={radius} fill="none" stroke="hsl(var(--border))" strokeOpacity="0.4" strokeWidth="0.6" />
        {/* progress ring */}
        <circle
          cx="50" cy="48" r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          transform="rotate(-90 50 48)"
          style={{ transition: "stroke-dasharray 250ms ease-out" }}
        />
      </svg>

      {/* Top: step indicator */}
      <div className="relative z-10 flex justify-center gap-2 px-6 pt-6">
        {Array.from({ length: totalSteps }).map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 max-w-16 rounded-full transition-colors ${
              i < stepIndex ? "bg-primary" : i === stepIndex ? "bg-primary/60" : "bg-muted"
            }`}
          />
        ))}
      </div>

      {/* Success tick centered in circle */}
      {status === "success" && (
        <div className="pointer-events-none absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2">
          <div className="grid h-20 w-20 place-items-center rounded-full bg-primary/20 backdrop-blur-sm animate-in zoom-in-50 duration-300">
            <CheckCircle2 className="h-12 w-12 text-primary" />
          </div>
        </div>
      )}

      {/* Bottom instruction */}
      <div className="relative z-10 mt-auto px-6 pb-10 text-center">
        <h2 className="font-display text-2xl font-bold text-foreground">{instruction}</h2>
        {subtext && <p className="mt-2 text-sm text-muted-foreground">{subtext}</p>}
      </div>
    </div>
  );
}
