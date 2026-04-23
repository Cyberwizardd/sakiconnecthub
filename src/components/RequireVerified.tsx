import { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useVerification } from "@/hooks/useVerification";

export function RequireVerified({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const { loading, verified } = useVerification();
  const location = useLocation();

  if (authLoading || loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  }

  if (!verified) {
    toast.error("Please complete verification first", {
      description: "Only verified users can list properties or services.",
    });
    return <Navigate to="/verify" replace />;
  }

  return <>{children}</>;
}
