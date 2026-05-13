import { useEffect, useRef, useState, useCallback } from "react";
import { Loader2, X, Camera, RotateCcw, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFaceLandmarker } from "@/hooks/useFaceLandmarker";
import { FaceCircleOverlay } from "./FaceCircleOverlay";

type Props = {
  onCapture: (blob: Blob, dataUrl: string) => void;
  onCancel: () => void;
};

type Phase = "permission" | "loading" | "detecting" | "preview" | "error";
type StepId = "center" | "blink" | "turn" | "smile";

const STEPS: { id: StepId; instruction: string; subtext: string }[] = [
  { id: "center", instruction: "Position your face", subtext: "Fit your face inside the circle" },
  { id: "blink", instruction: "Blink your eyes", subtext: "Blink once, slowly" },
  { id: "turn", instruction: "Turn your head", subtext: "Slowly to the left, then right" },
  { id: "smile", instruction: "Smile", subtext: "Show a natural smile" },
];

export function FaceVerification({ onCapture, onCancel }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const { ready, error: lmError, detect } = useFaceLandmarker();

  const [phase, setPhase] = useState<Phase>("permission");
  const [errMsg, setErrMsg] = useState<string>("");
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"idle" | "active" | "success" | "error">("active");
  const [hint, setHint] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const previewBlobRef = useRef<Blob | null>(null);

  // step-local detection state (refs to avoid re-renders in RAF)
  const centerFramesRef = useRef(0);
  const blinkStateRef = useRef<"open" | "closed">("open");
  const turnLeftRef = useRef(false);
  const turnRightRef = useRef(false);
  const stepStartRef = useRef(performance.now());
  const advancingRef = useRef(false);
  const stepIndexRef = useRef(0);

  useEffect(() => { stepIndexRef.current = stepIndex; }, [stepIndex]);

  const stopCamera = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const requestCamera = async () => {
    setPhase("loading");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setPhase("detecting");
      resetStep(0);
    } catch (e) {
      setErrMsg("Camera access denied. Please allow camera access in your browser settings.");
      setPhase("error");
    }
  };

  const resetStep = (idx: number) => {
    centerFramesRef.current = 0;
    blinkStateRef.current = "open";
    turnLeftRef.current = false;
    turnRightRef.current = false;
    stepStartRef.current = performance.now();
    advancingRef.current = false;
    setProgress(0);
    setStatus("active");
    setHint("");
    setStepIndex(idx);
  };

  const advance = () => {
    if (advancingRef.current) return;
    advancingRef.current = true;
    setStatus("success");
    setProgress(1);
    const next = stepIndexRef.current + 1;
    setTimeout(() => {
      if (next >= STEPS.length) {
        capture();
      } else {
        resetStep(next);
      }
    }, 700);
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video) return;
    const size = Math.min(video.videoWidth, video.videoHeight);
    const sx = (video.videoWidth - size) / 2;
    const sy = (video.videoHeight - size) / 2;
    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, sx, sy, size, size, 0, 0, 720, 720);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      previewBlobRef.current = blob;
      setPreviewUrl(url);
      setPhase("preview");
      stopCamera();
    }, "image/jpeg", 0.9);
  };

  // Detection loop
  useEffect(() => {
    if (phase !== "detecting" || !ready) return;
    const video = videoRef.current;
    if (!video) return;

    const loop = () => {
      if (!videoRef.current || video.readyState < 2) {
        rafRef.current = requestAnimationFrame(loop);
        return;
      }
      const result = detect(video, performance.now());
      if (result && result.faceLandmarks.length > 0) {
        processFrame(result);
      } else {
        // no face
        const elapsed = performance.now() - stepStartRef.current;
        if (elapsed > 3000) setHint("Move closer and face the camera");
      }
      // timeout
      const elapsed = performance.now() - stepStartRef.current;
      if (elapsed > 20000 && !advancingRef.current) {
        setHint("Hold still and try again");
        stepStartRef.current = performance.now();
      }
      rafRef.current = requestAnimationFrame(loop);
    };

    const processFrame = (result: any) => {
      const lm = result.faceLandmarks[0];
      const blends = result.faceBlendshapes?.[0]?.categories ?? [];
      const getBlend = (name: string) => blends.find((c: any) => c.categoryName === name)?.score ?? 0;

      // Face bbox in normalized coords
      let minX = 1, maxX = 0, minY = 1, maxY = 0;
      for (const p of lm) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      const w = maxX - minX;
      // Note: video is mirrored visually but landmark coords are unmirrored

      const idx = stepIndexRef.current;
      const step = STEPS[idx];

      if (step.id === "center") {
        const centered = Math.abs(cx - 0.5) < 0.12 && Math.abs(cy - 0.48) < 0.15 && w > 0.28 && w < 0.7;
        if (centered) {
          centerFramesRef.current++;
          setProgress(Math.min(centerFramesRef.current / 25, 1));
          setHint("");
          if (centerFramesRef.current >= 25) advance();
        } else {
          centerFramesRef.current = Math.max(0, centerFramesRef.current - 1);
          if (w <= 0.28) setHint("Move closer");
          else if (w >= 0.7) setHint("Move back a little");
          else setHint("Center your face in the circle");
        }
      } else if (step.id === "blink") {
        const blinkScore = Math.max(getBlend("eyeBlinkLeft"), getBlend("eyeBlinkRight"));
        if (blinkStateRef.current === "open" && blinkScore > 0.55) {
          blinkStateRef.current = "closed";
          setProgress(0.5);
        } else if (blinkStateRef.current === "closed" && blinkScore < 0.2) {
          advance();
        }
      } else if (step.id === "turn") {
        // Use nose tip (1) relative to face cheeks (234 left, 454 right)
        const nose = lm[1];
        const left = lm[234];
        const right = lm[454];
        if (nose && left && right) {
          const ratio = (nose.x - left.x) / (right.x - left.x);
          if (ratio < 0.38) turnLeftRef.current = true;
          if (ratio > 0.62) turnRightRef.current = true;
          const done = (turnLeftRef.current ? 1 : 0) + (turnRightRef.current ? 1 : 0);
          setProgress(done / 2);
          if (turnLeftRef.current && turnRightRef.current) advance();
          else if (!turnLeftRef.current && !turnRightRef.current) setHint("Turn slowly left, then right");
          else setHint("Now the other side");
        }
      } else if (step.id === "smile") {
        const smile = (getBlend("mouthSmileLeft") + getBlend("mouthSmileRight")) / 2;
        setProgress(Math.min(smile / 0.5, 1));
        if (smile > 0.5) advance();
      }
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, ready, detect]);

  // Permission screen
  if (phase === "permission") {
    return (
      <Shell onCancel={onCancel}>
        <div className="flex h-full flex-col items-center justify-center gap-8 px-6 text-center">
          <div className="grid h-32 w-32 place-items-center rounded-full bg-primary/10">
            <Camera className="h-14 w-14 text-primary" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold">Facial Verification</h2>
            <p className="mt-3 text-sm text-muted-foreground">
              We'll guide you through a quick liveness check. Please allow camera access to continue.
            </p>
          </div>
          <Button size="lg" className="w-full max-w-xs" onClick={requestCamera}>
            <Camera className="h-5 w-5" /> Start verification
          </Button>
        </div>
      </Shell>
    );
  }

  if (phase === "error") {
    return (
      <Shell onCancel={onCancel}>
        <div className="flex h-full flex-col items-center justify-center gap-6 px-6 text-center">
          <div className="grid h-20 w-20 place-items-center rounded-full bg-destructive/10">
            <X className="h-10 w-10 text-destructive" />
          </div>
          <p className="text-sm text-muted-foreground">{errMsg}</p>
          <Button onClick={() => setPhase("permission")}>Try again</Button>
        </div>
      </Shell>
    );
  }

  if (phase === "preview" && previewUrl) {
    return (
      <Shell onCancel={onCancel}>
        <div className="flex h-full flex-col items-center justify-between gap-6 px-6 py-8">
          <div className="text-center">
            <h2 className="font-display text-2xl font-bold">Looks good?</h2>
            <p className="mt-2 text-sm text-muted-foreground">Use this photo or retake</p>
          </div>
          <div className="relative aspect-square w-full max-w-xs overflow-hidden rounded-full border-4 border-primary shadow-lg">
            <img src={previewUrl} alt="Selfie preview" className="h-full w-full object-cover" style={{ transform: "scaleX(-1)" }} />
          </div>
          <div className="flex w-full max-w-xs flex-col gap-3">
            <Button
              size="lg"
              className="w-full"
              onClick={() => {
                if (previewBlobRef.current && previewUrl) onCapture(previewBlobRef.current, previewUrl);
              }}
            >
              <Check className="h-5 w-5" /> Use this photo
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full"
              onClick={() => {
                if (previewUrl) URL.revokeObjectURL(previewUrl);
                setPreviewUrl(null);
                previewBlobRef.current = null;
                requestCamera();
              }}
            >
              <RotateCcw className="h-5 w-5" /> Retake
            </Button>
          </div>
        </div>
      </Shell>
    );
  }

  // detecting / loading
  return (
    <Shell onCancel={onCancel}>
      <div className="relative h-full w-full overflow-hidden bg-background">
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ transform: "scaleX(-1)" }}
          playsInline
          muted
        />
        {(phase === "loading" || !ready) && (
          <div className="absolute inset-0 z-20 grid place-items-center bg-background/80">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                {lmError ? "Face detector failed to load" : "Loading face detector…"}
              </p>
            </div>
          </div>
        )}
        {phase === "detecting" && ready && (
          <FaceCircleOverlay
            progress={progress}
            status={status}
            instruction={STEPS[stepIndex].instruction}
            subtext={hint || STEPS[stepIndex].subtext}
            stepIndex={stepIndex}
            totalSteps={STEPS.length}
          />
        )}
      </div>
    </Shell>
  );
}

function Shell({ children, onCancel }: { children: React.ReactNode; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-black/60 sm:p-4">
      <div className="relative flex w-full max-w-md flex-col overflow-hidden bg-background shadow-2xl sm:rounded-3xl">
        <button
          onClick={onCancel}
          className="absolute right-4 top-4 z-30 grid h-10 w-10 place-items-center rounded-full bg-background/80 text-foreground backdrop-blur transition hover:bg-background"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
