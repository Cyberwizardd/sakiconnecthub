import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, ImageOff, Loader2, MessageCircle, Phone, Send, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { toast } from "sonner";

type Item = {
  id: string;
  title: string;
  description: string | null;
  price: number;
  category: string;
  condition: string;
  images: string[] | null;
  video_url: string | null;
  city: string;
  state: string;
  address: string | null;
  negotiable: boolean | null;
  created_at: string;
  seller_id: string;
};

type Profile = {
  id: string;
  display_name: string | null;
  username: string | null;
  avatar_url: string | null;
  verified: boolean;
  phone: string | null;
};

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
};

const PHONE_REVEAL_HOURS = 25;

function formatNaira(n: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);
}

export default function MarketplaceDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [item, setItem] = useState<Item | null>(null);
  const [seller, setSeller] = useState<Profile | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversationStartedAt, setConversationStartedAt] = useState<Date | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [chatOpen, setChatOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [creatingConvo, setCreatingConvo] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load item + seller
  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data: itemData, error } = await supabase
        .from("marketplace_items")
        .select(
          "id,title,description,price,category,condition,images,video_url,city,state,address,negotiable,created_at,seller_id",
        )
        .eq("id", id)
        .maybeSingle();

      if (cancelled) return;
      if (error || !itemData) {
        setItem(null);
        setLoading(false);
        return;
      }
      setItem(itemData as Item);

      const { data: profile } = await supabase
        .from("profiles")
        .select("id,display_name,username,avatar_url,verified,phone")
        .eq("id", (itemData as Item).seller_id)
        .maybeSingle();
      if (!cancelled) setSeller((profile as Profile) ?? null);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Find existing conversation between buyer and seller for this item
  useEffect(() => {
    if (!user || !item) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("conversations")
        .select("id,created_at")
        .eq("marketplace_item_id", item.id)
        .or(
          `and(participant_one.eq.${user.id},participant_two.eq.${item.seller_id}),and(participant_one.eq.${item.seller_id},participant_two.eq.${user.id})`,
        )
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      if (cancelled) return;
      if (data) {
        setConversationId(data.id);
        setConversationStartedAt(new Date(data.created_at));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, item]);

  // Load + subscribe to messages once we have a conversation
  useEffect(() => {
    if (!conversationId) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("messages")
        .select("id,conversation_id,sender_id,content,created_at")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });
      if (!cancelled) setMessages((data as Message[]) ?? []);
    })();

    const channel = supabase
      .channel(`messages:${conversationId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${conversationId}` },
        (payload) => {
          setMessages((prev) => {
            const m = payload.new as Message;
            if (prev.some((p) => p.id === m.id)) return prev;
            return [...prev, m];
          });
        },
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, chatOpen]);

  const isOwnListing = !!user && !!item && user.id === item.seller_id;

  // Phone reveal: only after 25h since first message AND seller hasn't replied since chat started
  const phoneAvailable = useMemo(() => {
    if (!conversationStartedAt || !seller?.phone || !item) return false;
    const sellerReplied = messages.some((m) => m.sender_id === item.seller_id);
    if (sellerReplied) return false;
    const hours = (Date.now() - conversationStartedAt.getTime()) / 36e5;
    return hours >= PHONE_REVEAL_HOURS;
  }, [conversationStartedAt, seller, messages, item]);

  const hoursUntilPhone = useMemo(() => {
    if (!conversationStartedAt) return null;
    const hours = (Date.now() - conversationStartedAt.getTime()) / 36e5;
    return Math.max(0, Math.ceil(PHONE_REVEAL_HOURS - hours));
  }, [conversationStartedAt]);

  const startChat = async () => {
    if (!user) {
      toast.error("Please sign in to chat with the seller");
      navigate("/auth", { state: { from: `/marketplace/${id}` } });
      return;
    }
    if (!item || isOwnListing) return;
    if (conversationId) {
      setChatOpen(true);
      return;
    }
    setCreatingConvo(true);
    const { data, error } = await supabase
      .from("conversations")
      .insert({
        participant_one: user.id,
        participant_two: item.seller_id,
        marketplace_item_id: item.id,
      })
      .select("id,created_at")
      .single();
    setCreatingConvo(false);
    if (error || !data) {
      toast.error("Could not start chat", { description: error?.message });
      return;
    }
    setConversationId(data.id);
    setConversationStartedAt(new Date(data.created_at));
    setChatOpen(true);
  };

  const sendMessage = async () => {
    const text = draft.trim();
    if (!text || !user || !conversationId) return;
    setSending(true);
    const { error } = await supabase.from("messages").insert({
      conversation_id: conversationId,
      sender_id: user.id,
      content: text,
    });
    setSending(false);
    if (error) {
      toast.error("Could not send message", { description: error.message });
      return;
    }
    setDraft("");
    await supabase
      .from("conversations")
      .update({ last_message_at: new Date().toISOString() })
      .eq("id", conversationId);
  };

  if (loading || authLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="font-display text-2xl font-bold">Item not found</h1>
          <p className="mt-2 text-muted-foreground">This listing may have been removed.</p>
          <Button asChild className="mt-6">
            <Link to="/marketplace">Back to Marketplace</Link>
          </Button>
        </div>
      </div>
    );
  }

  const sellerName = seller?.display_name || seller?.username || "Seller";
  const sellerInitial = sellerName.charAt(0).toUpperCase();
  const images = item.images ?? [];
  const cover = images[activeImage] ?? images[0];

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{item.title} — Saki Marketplace</title>
        <meta name="description" content={(item.description ?? item.title).slice(0, 155)} />
        <link rel="canonical" href={`/marketplace/${item.id}`} />
      </Helmet>
      <SiteHeader />

      <div className="container mx-auto px-4 py-6">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="mb-4">
          <ArrowLeft className="mr-1 h-4 w-4" /> Back
        </Button>

        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          {/* Gallery + details */}
          <div>
            <div className="overflow-hidden rounded-2xl border bg-card">
              <div className="relative aspect-[4/3] bg-muted">
                {cover ? (
                  <img src={cover} alt={item.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                    <ImageOff className="h-10 w-10" />
                  </div>
                )}
              </div>
              {images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto p-3">
                  {images.map((src, idx) => (
                    <button
                      key={src}
                      onClick={() => setActiveImage(idx)}
                      className={`h-16 w-20 shrink-0 overflow-hidden rounded-md border-2 transition ${
                        idx === activeImage ? "border-primary" : "border-transparent"
                      }`}
                    >
                      <img src={src} alt={`${item.title} ${idx + 1}`} className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {item.video_url && (
              <div className="mt-4 overflow-hidden rounded-2xl border bg-card">
                <video src={item.video_url} controls className="aspect-video w-full bg-black" />
              </div>
            )}

            <div className="mt-6 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="capitalize">{item.category}</Badge>
                <Badge variant="outline" className="capitalize">{item.condition.replace("_", " ")}</Badge>
                {item.negotiable && <Badge variant="outline">Negotiable</Badge>}
              </div>
              <h1 className="font-display text-3xl font-bold tracking-tight">{item.title}</h1>
              <p className="font-display text-3xl font-bold text-primary">{formatNaira(Number(item.price))}</p>
              <p className="text-sm text-muted-foreground">
                {[item.address, item.city, item.state].filter(Boolean).join(", ")}
              </p>
              {item.description && (
                <div className="prose prose-sm mt-4 max-w-none whitespace-pre-wrap text-foreground">
                  {item.description}
                </div>
              )}
            </div>
          </div>

          {/* Seller + chat */}
          <aside className="space-y-4">
            <div className="rounded-2xl border bg-card p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <Avatar className="h-14 w-14">
                  <AvatarImage src={seller?.avatar_url ?? undefined} alt={sellerName} />
                  <AvatarFallback>{sellerInitial}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <p className="truncate font-semibold">{sellerName}</p>
                    <VerifiedBadge verified={seller?.verified} size="sm" />
                  </div>
                  {seller?.username && (
                    <p className="truncate text-xs text-muted-foreground">@{seller.username}</p>
                  )}
                </div>
              </div>

              {seller?.verified && (
                <div className="mt-3 flex items-center gap-2 rounded-md bg-primary/10 px-3 py-2 text-xs text-primary">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified seller
                </div>
              )}

              {isOwnListing ? (
                <p className="mt-4 rounded-md border border-dashed p-3 text-center text-sm text-muted-foreground">
                  This is your listing.
                </p>
              ) : (
                <>
                  <Button className="mt-4 w-full" onClick={startChat} disabled={creatingConvo}>
                    {creatingConvo ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <MessageCircle className="mr-2 h-4 w-4" />
                    )}
                    {user ? "Chat with seller" : "Sign in to chat"}
                  </Button>

                  <div className="mt-3 rounded-md border bg-muted/40 p-3 text-xs">
                    <div className="flex items-center gap-2 font-medium">
                      <Phone className="h-3.5 w-3.5" /> Phone number
                    </div>
                    {phoneAvailable ? (
                      <a
                        href={`tel:${seller?.phone}`}
                        className="mt-1 block font-mono text-base font-semibold text-primary"
                      >
                        {seller?.phone}
                      </a>
                    ) : (
                      <p className="mt-1 text-muted-foreground">
                        {!conversationStartedAt
                          ? "Start a chat first. Phone number unlocks 25 hours later if the seller hasn't replied."
                          : hoursUntilPhone && hoursUntilPhone > 0
                            ? `Available in ~${hoursUntilPhone}h if the seller doesn't reply.`
                            : "Seller already replied — keep chatting in the app."}
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Chat panel */}
            {chatOpen && conversationId && !isOwnListing && (
              <div className="flex h-[480px] flex-col rounded-2xl border bg-card shadow-sm">
                <div className="border-b px-4 py-3 text-sm font-semibold">Chat with {sellerName}</div>
                <div className="flex-1 space-y-2 overflow-y-auto p-4">
                  {messages.length === 0 ? (
                    <p className="text-center text-sm text-muted-foreground">Say hi 👋</p>
                  ) : (
                    messages.map((m) => {
                      const mine = m.sender_id === user?.id;
                      return (
                        <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                          <div
                            className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${
                              mine
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-foreground"
                            }`}
                          >
                            {m.content}
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendMessage();
                  }}
                  className="flex items-center gap-2 border-t p-3"
                >
                  <Input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Type a message…"
                    disabled={sending}
                  />
                  <Button type="submit" size="icon" disabled={sending || !draft.trim()}>
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </Button>
                </form>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
