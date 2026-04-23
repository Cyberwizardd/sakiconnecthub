import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return json({ error: "Unauthorized" }, 401);
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
    const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(SUPABASE_URL, ANON, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claims, error: claimsErr } = await userClient.auth.getClaims(token);
    if (claimsErr || !claims?.claims?.sub) return json({ error: "Unauthorized" }, 401);
    const callerId = claims.claims.sub as string;

    // Verify admin
    const { data: isAdmin } = await userClient.rpc("has_role", { _user_id: callerId, _role: "admin" });
    if (!isAdmin) return json({ error: "Admin only" }, 403);

    const body = await req.json();
    const { verification_id, action, notes } = body as {
      verification_id: string;
      action: "approve" | "reject";
      notes?: string;
    };
    if (!verification_id || !["approve", "reject"].includes(action)) {
      return json({ error: "Invalid input" }, 400);
    }

    const admin = createClient(SUPABASE_URL, SERVICE);

    const { data: v, error: vErr } = await admin
      .from("verifications")
      .select("*")
      .eq("id", verification_id)
      .single();
    if (vErr || !v) return json({ error: "Verification not found" }, 404);

    if (v.permanently_banned) return json({ error: "User permanently banned" }, 400);

    if (action === "approve") {
      await admin.from("verifications").update({
        status: "approved",
        admin_notes: notes ?? null,
        updated_at: new Date().toISOString(),
      }).eq("id", verification_id);

      await admin.from("profiles").update({ verified: true }).eq("id", v.user_id);

      // Grant 'agent' role if not already
      await admin.from("user_roles").upsert(
        { user_id: v.user_id, role: "agent" },
        { onConflict: "user_id,role", ignoreDuplicates: true },
      );

      return json({ ok: true, status: "approved" });
    }

    // REJECT path
    const newCount = (v.rejection_count ?? 0) + 1;

    // 3-strike inside one cycle => 3-day ban
    // 6 total rejections (cycle 2) => permanent ban + email blocklist + delete user data
    const willPermBan = newCount >= 6;
    const willTempBan = newCount % 3 === 0 && !willPermBan;

    const update: Record<string, unknown> = {
      status: "rejected",
      admin_notes: notes ?? null,
      rejection_count: newCount,
      updated_at: new Date().toISOString(),
    };
    if (willTempBan) {
      const until = new Date();
      until.setDate(until.getDate() + 3);
      update.banned_until = until.toISOString();
    }
    if (willPermBan) {
      update.permanently_banned = true;
    }

    await admin.from("verifications").update(update).eq("id", verification_id);
    await admin.from("profiles").update({ verified: false }).eq("id", v.user_id);

    if (willPermBan) {
      // Get user email for blocklist
      const { data: userData } = await admin.auth.admin.getUserById(v.user_id);
      const email = userData?.user?.email;
      if (email) {
        await admin.from("email_blocklist").insert({
          email: email.toLowerCase(),
          reason: `Permanently banned after 6 failed verifications (verification ${verification_id})`,
        });
      }
      // Delete user account + cascading data
      await admin.auth.admin.deleteUser(v.user_id);
    }

    return json({ ok: true, status: "rejected", rejection_count: newCount, temp_ban: willTempBan, perm_ban: willPermBan });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    return json({ error: msg }, 500);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
