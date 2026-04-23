import { useMemo, useRef, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { ImagePlus, Loader2, Trash2, Video, X } from "lucide-react";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const CATEGORIES = [
  { value: "phones", label: "Phone" },
  { value: "electronics", label: "Electronics" },
  { value: "furniture", label: "Furniture" },
  { value: "shoe", label: "Shoe" },
  { value: "cloth", label: "Cloth" },
  { value: "hair", label: "Hair" },
  { value: "other", label: "Others" },
] as const;

const CONDITIONS_DEFAULT = [
  { value: "new", label: "Brand New" },
  { value: "fairly_used", label: "Fairly Used" },
  { value: "pre_order", label: "Pre-order" },
] as const;

const CONDITIONS_PHONE = [
  ...CONDITIONS_DEFAULT,
  { value: "uk_used", label: "UK Used" },
] as const;

const MAX_IMAGES = 8;
const MIN_IMAGES = 1;
const MAX_IMAGE_MB = 8;
const MAX_VIDEO_MB = 60;

const schema = z.object({
  title: z.string().trim().min(3, "Title is too short").max(120),
  description: z.string().trim().max(2000).optional(),
  category: z.enum([
    "phones",
    "electronics",
    "furniture",
    "shoe",
    "cloth",
    "hair",
    "other",
  ]),
  condition: z.enum(["new", "fairly_used", "pre_order", "uk_used"]),
  price: z.number().positive("Price must be greater than 0").max(1_000_000_000),
});

export default function PostMarketplace() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("");
  const [condition, setCondition] = useState<string>("");
  const [price, setPrice] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [video, setVideo] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const conditions = category === "phones" ? CONDITIONS_PHONE : CONDITIONS_DEFAULT;

  const imagePreviews = useMemo(
    () => images.map((f) => ({ file: f, url: URL.createObjectURL(f) })),
    [images],
  );
  const videoPreview = useMemo(
    () => (video ? URL.createObjectURL(video) : null),
    [video],
  );

  const handleAddImages = (files: FileList | null) => {
    if (!files) return;
    const incoming = Array.from(files);
    for (const f of incoming) {
      if (!f.type.startsWith("image/")) {
        toast({ title: "Only images allowed", description: f.name, variant: "destructive" });
        return;
      }
      if (f.size > MAX_IMAGE_MB * 1024 * 1024) {
        toast({ title: "Image too large", description: `${f.name} exceeds ${MAX_IMAGE_MB}MB`, variant: "destructive" });
        return;
      }
    }
    setImages((prev) => [...prev, ...incoming].slice(0, MAX_IMAGES));
    if (imageInputRef.current) imageInputRef.current.value = "";
  };

  const handleSetVideo = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    if (!f.type.startsWith("video/")) {
      toast({ title: "Only videos allowed", variant: "destructive" });
      return;
    }
    if (f.size > MAX_VIDEO_MB * 1024 * 1024) {
      toast({ title: "Video too large", description: `Max ${MAX_VIDEO_MB}MB`, variant: "destructive" });
      return;
    }
    setVideo(f);
    if (videoInputRef.current) videoInputRef.current.value = "";
  };

  const removeImage = (idx: number) => setImages((prev) => prev.filter((_, i) => i !== idx));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ title: "Please sign in", variant: "destructive" });
      navigate("/auth");
      return;
    }

    const parsed = schema.safeParse({
      title,
      description: description || undefined,
      category,
      condition,
      price: Number(price),
    });
    if (!parsed.success) {
      toast({
        title: "Check your form",
        description: parsed.error.errors[0]?.message ?? "Invalid input",
        variant: "destructive",
      });
      return;
    }

    if (images.length < MIN_IMAGES) {
      toast({ title: "At least 1 picture is required", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      // Upload images
      const imageUrls: string[] = [];
      for (let i = 0; i < images.length; i++) {
        const file = images[i];
        const ext = file.name.split(".").pop() ?? "jpg";
        const path = `${user.id}/${Date.now()}-${i}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("marketplace-images")
          .upload(path, file, { cacheControl: "3600", upsert: false });
        if (upErr) throw upErr;
        const { data } = supabase.storage.from("marketplace-images").getPublicUrl(path);
        imageUrls.push(data.publicUrl);
      }

      // Upload video (optional)
      let videoUrl: string | null = null;
      if (video) {
        const ext = video.name.split(".").pop() ?? "mp4";
        const path = `${user.id}/${Date.now()}.${ext}`;
        const { error: vErr } = await supabase.storage
          .from("marketplace-videos")
          .upload(path, video, { cacheControl: "3600", upsert: false });
        if (vErr) throw vErr;
        const { data } = supabase.storage.from("marketplace-videos").getPublicUrl(path);
        videoUrl = data.publicUrl;
      }

      const { error: insertErr } = await supabase.from("marketplace_items").insert({
        seller_id: user.id,
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        category: parsed.data.category as never,
        condition: parsed.data.condition as never,
        price: parsed.data.price,
        images: imageUrls,
        video_url: videoUrl,
      });
      if (insertErr) throw insertErr;

      toast({ title: "Listing posted!", description: "Your item is now live." });
      navigate("/marketplace");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      toast({ title: "Failed to post", description: msg, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Post a Listing — SakiConnect</title>
        <meta name="description" content="Post goods or services on SakiConnect marketplace. Upload photos and a video, set price and condition." />
      </Helmet>
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">
          <section className="bg-gradient-emerald py-12 text-primary-foreground">
            <div className="container-saki">
              <span className="inline-flex rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-widest text-accent backdrop-blur-sm">
                Marketplace
              </span>
              <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">Post a good or service</h1>
              <p className="mt-3 max-w-2xl text-primary-foreground/80">
                Add at least 1 photo (up to {MAX_IMAGES}) and an optional short video. Verified or not — anyone signed in can post.
              </p>
            </div>
          </section>

          <section className="py-10">
            <div className="container-saki">
              <form
                onSubmit={handleSubmit}
                className="mx-auto max-w-2xl space-y-6 rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8"
              >
                {/* Title */}
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. iPhone 13 Pro Max 256GB"
                    maxLength={120}
                    required
                  />
                </div>

                {/* Category + Condition */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select
                      value={category}
                      onValueChange={(v) => {
                        setCategory(v);
                        // reset condition if it becomes invalid
                        if (v !== "phones" && condition === "uk_used") setCondition("");
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((c) => (
                          <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Condition</Label>
                    <Select value={condition} onValueChange={setCondition}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select condition" />
                      </SelectTrigger>
                      <SelectContent>
                        {conditions.map((c) => (
                          <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Price */}
                <div className="space-y-2">
                  <Label htmlFor="price">Price (₦)</Label>
                  <Input
                    id="price"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="any"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g. 250000"
                    required
                  />
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add details, location, what's included..."
                    rows={4}
                    maxLength={2000}
                  />
                </div>

                {/* Images */}
                <div className="space-y-2">
                  <Label>
                    Photos <span className="text-muted-foreground font-normal">(at least 1, up to {MAX_IMAGES})</span>
                  </Label>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                    {imagePreviews.map((p, idx) => (
                      <div key={p.url} className="group relative aspect-square overflow-hidden rounded-lg border border-border bg-muted">
                        <img src={p.url} alt={`upload ${idx + 1}`} className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-background/90 text-foreground shadow-sm opacity-0 transition group-hover:opacity-100"
                          aria-label="Remove image"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                    {images.length < MAX_IMAGES && (
                      <button
                        type="button"
                        onClick={() => imageInputRef.current?.click()}
                        className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border bg-muted/40 text-xs text-muted-foreground transition hover:border-primary hover:text-primary"
                      >
                        <ImagePlus className="h-5 w-5" />
                        Add photo
                      </button>
                    )}
                  </div>
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleAddImages(e.target.files)}
                  />
                  <p className="text-xs text-muted-foreground">Max {MAX_IMAGE_MB}MB per image.</p>
                </div>

                {/* Video */}
                <div className="space-y-2">
                  <Label>
                    Video <span className="text-muted-foreground font-normal">(optional, 1 file)</span>
                  </Label>
                  {video && videoPreview ? (
                    <div className="relative overflow-hidden rounded-lg border border-border bg-muted">
                      <video src={videoPreview} controls className="w-full" />
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive"
                        onClick={() => setVideo(null)}
                        className="absolute right-2 top-2"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => videoInputRef.current?.click()}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/40 px-4 py-6 text-sm text-muted-foreground transition hover:border-primary hover:text-primary"
                    >
                      <Video className="h-5 w-5" />
                      Upload a video
                    </button>
                  )}
                  <input
                    ref={videoInputRef}
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => handleSetVideo(e.target.files)}
                  />
                  <p className="text-xs text-muted-foreground">Max {MAX_VIDEO_MB}MB.</p>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={() => navigate(-1)} disabled={submitting}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="hero" disabled={submitting}>
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    {submitting ? "Posting..." : "Post listing"}
                  </Button>
                </div>
              </form>
            </div>
          </section>
        </main>
        <SiteFooter />
      </div>
    </>
  );
}
