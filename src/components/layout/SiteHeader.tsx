import { useState } from "react";
import { Link, NavLink as RRNavLink, useLocation } from "react-router-dom";
import { Menu, X, Home, Store, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/useAuth";

const navItems = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/properties", label: "Properties", icon: Home },
  { to: "/marketplace", label: "Marketplace", icon: Store },
  { to: "/agents", label: "Agents" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="container-saki flex h-16 items-center justify-between gap-6 lg:h-20">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isHome = item.to === "/";
            const active = isHome
              ? pathname === "/"
              : pathname === item.to || pathname.startsWith(item.to + "/");
            return (
              <RRNavLink
                key={item.to}
                to={item.to}
                end={item.end}
                reloadDocument={isHome}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-base",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                )}
              >
                {Icon && <Icon className="h-4 w-4" />}
                {item.label}
              </RRNavLink>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <Button asChild variant="ghost" size="sm">
              <Link to="/dashboard"><LayoutDashboard className="h-4 w-4" /> Dashboard</Link>
            </Button>
          ) : (
            <Button asChild variant="ghost" size="sm">
              <Link to="/auth">Sign in</Link>
            </Button>
          )}
          <Button asChild variant="hero" size="sm">
            <Link to="/list-property">List a property</Link>
          </Button>
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-full border border-border bg-background lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border/60 bg-background lg:hidden">
          <div className="container-saki flex flex-col gap-1 py-4">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-4 py-3 text-sm font-medium text-foreground hover:bg-secondary"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 px-1">
              <Button asChild variant="outline" size="sm">
                <Link to={user ? "/dashboard" : "/auth"} onClick={() => setOpen(false)}>
                  {user ? "Dashboard" : "Sign in"}
                </Link>
              </Button>
              <Button asChild variant="hero" size="sm">
                <Link to="/list-property" onClick={() => setOpen(false)}>List property</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
