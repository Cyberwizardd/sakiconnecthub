import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export type VerificationStatus = "pending" | "approved" | "rejected" | null;

export type VerificationState = {
  loading: boolean;
  verified: boolean;
  status: VerificationStatus;
  rejectionCount: number;
  bannedUntil: Date | null;
  permanentlyBanned: boolean;
  hasSubmission: boolean;
  refresh: () => Promise<void>;
};

export function useVerification(): VerificationState {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [status, setStatus] = useState<VerificationStatus>(null);
  const [rejectionCount, setRejectionCount] = useState(0);
  const [bannedUntil, setBannedUntil] = useState<Date | null>(null);
  const [permanentlyBanned, setPermanentlyBanned] = useState(false);
  const [hasSubmission, setHasSubmission] = useState(false);

  const load = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const [{ data: profile }, { data: vRows }] = await Promise.all([
      supabase.from("profiles").select("verified").eq("id", user.id).maybeSingle(),
      supabase
        .from("verifications")
        .select("status, rejection_count, banned_until, permanently_banned")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1),
    ]);
    setVerified(!!profile?.verified);
    const v = vRows?.[0];
    setHasSubmission(!!v);
    setStatus((v?.status as VerificationStatus) ?? null);
    setRejectionCount(v?.rejection_count ?? 0);
    setBannedUntil(v?.banned_until ? new Date(v.banned_until) : null);
    setPermanentlyBanned(!!v?.permanently_banned);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  return {
    loading,
    verified,
    status,
    rejectionCount,
    bannedUntil,
    permanentlyBanned,
    hasSubmission,
    refresh: load,
  };
}
