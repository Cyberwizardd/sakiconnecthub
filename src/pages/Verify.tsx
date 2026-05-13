import { useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";
import { Camera, CheckCircle2, Clock, Loader2, ShieldAlert, ShieldCheck, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useVerification } from "@/hooks/useVerification";
import { supabase } from "@/integrations/supabase/client";
import { FaceVerification } from "@/components/verify/FaceVerification";

const Required = () => <span className="text-destructive">*</span>;

const schema = z.object({
  surname: z.string().trim().min(2, "Surname is required").max(80),
  given_name: z.string().trim().min(2, "Given name is required").max(80),
  gender: z.enum(["male", "female", "other"], { errorMap: () => ({ message: "Gender is required" }) }),
  dob: z.string().min(1, "Date of birth is required"),
  phone: z.string().trim().min(7, "Phone is required").max(20),
  office_address: z.string().trim().min(5, "Office address is required").max(255),
});

export default function Verify() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const v = useVerification();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    surname: "",
    given_name: "",
    gender: "" as "" | "male" | "female" | "other",
    dob: "",
    phone: "",
    office_address: "",
  });

  const [passportFile, setPassportFile] = useState<File | null>(null);
  const [passportPreview, setPassportPreview] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [selfieDataUrl, setSelfieDataUrl] = useState<string | null>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [showFaceVerify, setShowFaceVerify] = useState(false);

  useEffect(() => {
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraOn(true);
    } catch (err) {
      console.error(err);
      toast.error("Camera access denied", { description: "Please allow camera access to capture selfie." });
    }
  };

  const captureSelfie = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    setSelfieDataUrl(dataUrl);
    stopCamera();
  };

  const retakeSelfie = () => {
    setSelfieDataUrl(null);
    startCamera();
  };

  const onPassportChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5 MB");
      return;
    }
    setPassportFile(f);
    setPassportPreview(URL.createObjectURL(f));
  };

  const goStep2 = () => {
    const result = schema.safeParse(form);
    if (!result.success) {
      toast.error(result.error.errors[0].message);
      return;
    }
    if (!passportFile) {
      toast.error("Passport photo is required");
      return;
    }
    setStep(2);
    setShowFaceVerify(true);
  };

  const dataUrlToBlob = async (dataUrl: string) => (await fetch(dataUrl)).blob();

  const submit = async () => {
    if (!user) return;
    if (!passportFile || !selfieDataUrl) {
      toast.error("Passport and selfie are required");
      return;
    }
    setSubmitting(true);
    try {
      const passportPath = `${user.id}/passport-${Date.now()}.${passportFile.name.split(".").pop() ?? "jpg"}`;
      const selfiePath = `${user.id}/selfie-${Date.now()}.jpg`;
      const selfieBlob = await dataUrlToBlob(selfieDataUrl);

      const [pUp, sUp] = await Promise.all([
        supabase.storage.from("verification-docs").upload(passportPath, passportFile, { upsert: true }),
        supabase.storage.from("verification-docs").upload(selfiePath, selfieBlob, { upsert: true, contentType: "image/jpeg" }),
      ]);
      if (pUp.error) throw pUp.error;
      if (sUp.error) throw sUp.error;

      // If user has a previous (non-permanent) submission, update it; otherwise insert.
      let upsertErr: unknown = null;
      if (v.hasSubmission && !v.permanentlyBanned) {
        const { error } = await supabase
          .from("verifications")
          .update({
            surname: form.surname,
            given_name: form.given_name,
            dob: form.dob,
            gender: form.gender,
            phone: form.phone,
            office_address: form.office_address,
            passport_photo_url: passportPath,
            selfie_url: selfiePath,
            full_name: `${form.surname} ${form.given_name}`,
            id_type: "passport_photo",
            status: "pending",
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id);
        upsertErr = error;
      } else {
        const { error } = await supabase.from("verifications").insert({
          user_id: user.id,
          surname: form.surname,
          given_name: form.given_name,
          dob: form.dob,
          gender: form.gender,
          phone: form.phone,
          office_address: form.office_address,
          passport_photo_url: passportPath,
          selfie_url: selfiePath,
          full_name: `${form.surname} ${form.given_name}`,
          id_type: "passport_photo",
          requested_role: "agent",
          status: "pending",
        });
        upsertErr = error;
      }
      if (upsertErr) throw upsertErr;

      // Update profile phone + avatar (passport doubles as profile pic)
      const { data: pubUrl } = supabase.storage.from("verification-docs").getPublicUrl(passportPath);
      await supabase
        .from("profiles")
        .update({ phone: form.phone, avatar_url: pubUrl.publicUrl, display_name: `${form.given_name} ${form.surname}` })
        .eq("id", user.id);

      await v.refresh();
      setStep(3);
      toast.success("Verification submitted", { description: "An admin will review your details shortly." });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Submission failed";
      toast.error("Submission failed", { description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  if (!authLoading && !user) return <Navigate to="/auth" replace state={{ from: "/verify" }} />;

  // Banned states
  if (v.permanentlyBanned) {
    return (
      <Shell>
        <BanCard
          icon={<ShieldAlert className="h-10 w-10" />}
          title="Account permanently banned"
          desc="You have failed verification too many times. Your account access is permanently restricted and you may not re-register with this email. If you believe this is a mistake, contact support."
        />
      </Shell>
    );
  }
  if (v.bannedUntil && v.bannedUntil > new Date()) {
    return (
      <Shell>
        <BanCard
          icon={<Clock className="h-10 w-10" />}
          title="Verification temporarily blocked"
          desc={`You can retry verification after ${v.bannedUntil.toLocaleString()}. (3 failed attempts triggered a 3-day cooldown.)`}
        />
      </Shell>
    );
  }
  if (v.verified) {
    return (
      <Shell>
        <div className="rounded-3xl border border-border bg-card p-10 text-center shadow-soft">
          <ShieldCheck className="mx-auto h-12 w-12 text-primary" />
          <h2 className="mt-4 font-display text-2xl font-bold">You're verified</h2>
          <p className="mt-2 text-muted-foreground">You can now list properties and use all dashboard features.</p>
          <Button className="mt-6" onClick={() => navigate("/dashboard")}>Go to dashboard</Button>
        </div>
      </Shell>
    );
  }
  if (v.status === "pending") {
    return (
      <Shell>
        <div className="rounded-3xl border border-border bg-card p-10 text-center shadow-soft">
          <Clock className="mx-auto h-12 w-12 text-accent" />
          <h2 className="mt-4 font-display text-2xl font-bold">Verification pending review</h2>
          <p className="mt-2 text-muted-foreground">An admin will review your submission shortly. You'll be notified once approved.</p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <Helmet><title>Verify your account — SakiConnect</title></Helmet>

      <div className="mb-6 flex items-center gap-3">
        <StepDot n={1} active={step === 1} done={step > 1} label="Your details" />
        <div className="h-px flex-1 bg-border" />
        <StepDot n={2} active={step === 2} done={step > 2} label="Live selfie" />
        <div className="h-px flex-1 bg-border" />
        <StepDot n={3} active={step === 3} done={false} label="Review" />
      </div>

      {v.status === "rejected" && (
        <div className="mb-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
          Your previous submission was rejected. Attempts: <strong>{v.rejectionCount}/3</strong> before a 3-day cooldown.
        </div>
      )}

      {step === 1 && (
        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
          <h2 className="font-display text-xl font-bold">Personal details</h2>
          <p className="mt-1 text-sm text-muted-foreground">All fields marked <Required /> are required.</p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <Field label="Surname" required>
              <Input value={form.surname} onChange={(e) => setForm({ ...form, surname: e.target.value })} />
            </Field>
            <Field label="Given name" required>
              <Input value={form.given_name} onChange={(e) => setForm({ ...form, given_name: e.target.value })} />
            </Field>
            <Field label="Gender" required>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value as typeof form.gender })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-sm"
              >
                <option value="">Select gender…</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </Field>
            <Field label="Date of birth" required>
              <Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
            </Field>
            <Field label="Phone number" required>
              <Input type="tel" placeholder="+234 …" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Office address" required>
                <Textarea rows={3} value={form.office_address} onChange={(e) => setForm({ ...form, office_address: e.target.value })} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Passport photo (used as profile picture)" required>
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-border p-4 hover:border-primary">
                  {passportPreview ? (
                    <img src={passportPreview} alt="Passport preview" className="h-20 w-20 rounded-lg object-cover" />
                  ) : (
                    <div className="grid h-20 w-20 place-items-center rounded-lg bg-secondary">
                      <Upload className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1 text-sm">
                    <div className="font-medium">{passportFile?.name ?? "Click to upload (max 5 MB)"}</div>
                    <div className="text-muted-foreground">JPG / PNG, clear face, plain background</div>
                  </div>
                  <input type="file" accept="image/*" className="hidden" onChange={onPassportChange} />
                </label>
              </Field>
            </div>
          </div>

          <div className="mt-8 flex justify-end">
            <Button onClick={goStep2}>Continue to selfie</Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
          <h2 className="font-display text-xl font-bold">Live selfie</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Position your face in the frame and capture a clear photo. This proves you're a real person.
          </p>

          <div className="mt-6 flex flex-col items-center gap-4">
            <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border bg-secondary aspect-[4/3]">
              {selfieDataUrl ? (
                <img src={selfieDataUrl} alt="Captured selfie" className="h-full w-full object-cover" />
              ) : (
                <video ref={videoRef} className="h-full w-full object-cover" playsInline muted />
              )}
              <canvas ref={canvasRef} className="hidden" />
              {!cameraOn && !selfieDataUrl && (
                <div className="absolute inset-0 grid place-items-center">
                  <Button onClick={startCamera} variant="hero"><Camera className="h-4 w-4" /> Start camera</Button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              {cameraOn && !selfieDataUrl && (
                <Button onClick={captureSelfie}><Camera className="h-4 w-4" /> Capture</Button>
              )}
              {selfieDataUrl && (
                <Button variant="outline" onClick={retakeSelfie}>Retake</Button>
              )}
            </div>
          </div>

          <div className="mt-8 flex justify-between">
            <Button variant="ghost" onClick={() => { stopCamera(); setStep(1); }}>Back</Button>
            <Button onClick={submit} disabled={!selfieDataUrl || submitting}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit for review"}
            </Button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="rounded-3xl border border-border bg-card p-10 text-center shadow-soft">
          <CheckCircle2 className="mx-auto h-12 w-12 text-primary" />
          <h2 className="mt-4 font-display text-2xl font-bold">Submitted!</h2>
          <p className="mt-2 text-muted-foreground">An admin will review your verification shortly.</p>
          <Button className="mt-6" onClick={() => navigate("/dashboard")}>Back to dashboard</Button>
        </div>
      )}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-background py-12">
        <div className="container-saki max-w-3xl">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label} {required && <Required />}</Label>
      {children}
    </div>
  );
}

function StepDot({ n, active, done, label }: { n: number; active: boolean; done: boolean; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={`grid h-8 w-8 place-items-center rounded-full text-sm font-bold ${
        done ? "bg-primary text-primary-foreground" : active ? "bg-primary/20 text-primary ring-2 ring-primary" : "bg-secondary text-muted-foreground"
      }`}>{done ? <CheckCircle2 className="h-4 w-4" /> : n}</div>
      <span className={`hidden text-sm font-medium sm:inline ${active ? "text-foreground" : "text-muted-foreground"}`}>{label}</span>
    </div>
  );
}

function BanCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="rounded-3xl border border-destructive/30 bg-destructive/5 p-10 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-destructive/10 text-destructive">{icon}</div>
      <h2 className="mt-4 font-display text-2xl font-bold">{title}</h2>
      <p className="mt-2 text-muted-foreground">{desc}</p>
    </div>
  );
}
