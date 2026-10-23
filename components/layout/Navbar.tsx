"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Profile } from "@/types/database.types";
import {
  Recycle,
  Menu,
  X,
  PlusCircle,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export interface NavbarProps {
  initialProfile?: Profile | null;
}

export function Navbar({ initialProfile }: NavbarProps) {
  const [profile, setProfile] = React.useState<Profile | null>(initialProfile || null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  React.useEffect(() => {
    // If not passed initially, or on mount, fetch current session & profile
    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .single();
        if (data) {
          setProfile(data);
        }
      } else {
        setProfile(null);
      }
    }

    if (!initialProfile) {
      loadUser();
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();
        setProfile(data || null);
      } else {
        setProfile(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [initialProfile, supabase]);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await supabase.auth.signOut();
      setProfile(null);
      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Logout error", err);
    } finally {
      setIsLoggingOut(false);
      setIsMobileMenuOpen(false);
    }
  };

  const isAdmin = profile?.role === "admin";
  const isAuthenticated = !!profile;

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-beige-soft/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Brand */}
          <Link
            href={isAuthenticated ? (isAdmin ? "/admin" : "/dashboard") : "/"}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-500 to-sky-400 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform duration-200">
              <Recycle className="w-6 h-6 animate-pulse-slow" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg sm:text-xl tracking-tight text-brand-text leading-none flex items-center gap-1.5">
                Smart Waste
                {isAdmin && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-300">
                    Admin
                  </span>
                )}
              </span>
              <span className="text-[11px] text-brand-secondary tracking-wider uppercase font-medium">
                Clean Community Platform
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1 lg:gap-2">
            {!isAuthenticated ? (
              <>
                <Link
                  href="/"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive("/")
                      ? "text-sky-600 bg-sky-50"
                      : "text-brand-text hover:text-sky-600 hover:bg-slate-50"
                  }`}
                >
                  Home
                </Link>
                <Link
                  href="/#how-it-works"
                  className="px-3 py-2 rounded-lg text-sm font-medium text-brand-text hover:text-sky-600 hover:bg-slate-50 transition-colors"
                >
                  How It Works
                </Link>
                <div className="h-5 w-px bg-slate-200 mx-2" />
                <Link href="/login">
                  <Button variant="outline" size="sm">
                    Log In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="sm">
                    Register
                  </Button>
                </Link>
              </>
            ) : isAdmin ? (
              <>
                <Link
                  href="/admin"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive("/admin")
                      ? "text-sky-600 bg-sky-50 font-semibold"
                      : "text-brand-text hover:text-sky-600 hover:bg-slate-50"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-sky-500" />
                  Admin Dashboard
                </Link>
                <div className="h-5 w-px bg-slate-200 mx-2" />
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-brand-secondary bg-slate-100 px-2.5 py-1.5 rounded-lg border border-slate-200">
                    <UserIcon className="w-3.5 h-3.5 text-slate-500" />
                    <span>{profile?.full_name || "Admin"}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    isLoading={isLoggingOut}
                    className="text-slate-600 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="w-4 h-4 mr-1.5" />
                    Log Out
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/dashboard"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive("/dashboard")
                      ? "text-sky-600 bg-sky-50 font-semibold"
                      : "text-brand-text hover:text-sky-600 hover:bg-slate-50"
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 text-sky-500" />
                  Dashboard
                </Link>
                <Link
                  href="/complaints"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive("/complaints") && !pathname.includes("/new")
                      ? "text-sky-600 bg-sky-50 font-semibold"
                      : "text-brand-text hover:text-sky-600 hover:bg-slate-50"
                  }`}
                >
                  <ClipboardList className="w-4 h-4 text-sky-500" />
                  Track Complaints
                </Link>
                <Link href="/complaints/new">
                  <Button variant="primary" size="sm" className="ml-1 gap-1.5">
                    <PlusCircle className="w-4 h-4" />
                    Report Waste
                  </Button>
                </Link>
                <div className="h-5 w-px bg-slate-200 mx-2" />
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-brand-secondary bg-beige/60 px-2.5 py-1.5 rounded-lg border border-beige-soft">
                    {profile?.full_name || "Citizen"}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    isLoading={isLoggingOut}
                    className="text-slate-600 hover:text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="w-4 h-4 mr-1.5" />
                    Log Out
                  </Button>
                </div>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg text-brand-text hover:bg-slate-100 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 text-brand-text" />
              ) : (
                <Menu className="w-6 h-6 text-brand-text" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3 shadow-lg animate-in slide-in-from-top duration-200">
          {!isAuthenticated ? (
            <div className="flex flex-col space-y-2">
              <Link
                href="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-base font-medium text-brand-text hover:bg-slate-50"
              >
                Home
              </Link>
              <Link
                href="/#how-it-works"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-base font-medium text-brand-text hover:bg-slate-50"
              >
                How It Works
              </Link>
              <div className="pt-2 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full"
                >
                  <Button variant="outline" className="w-full">
                    Log In
                  </Button>
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full"
                >
                  <Button variant="primary" className="w-full">
                    Register
                  </Button>
                </Link>
              </div>
            </div>
          ) : isAdmin ? (
            <div className="flex flex-col space-y-2">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 mb-1 flex items-center justify-between">
                <div>
                  <p className="text-xs text-brand-secondary">Signed in as Administrator</p>
                  <p className="text-sm font-bold text-brand-text">{profile?.full_name}</p>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-300">
                  Admin
                </span>
              </div>
              <Link
                href="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-medium ${
                  isActive("/admin") ? "text-sky-600 bg-sky-50 font-semibold" : "text-brand-text"
                }`}
              >
                <ShieldCheck className="w-5 h-5 text-sky-500" />
                Admin Dashboard
              </Link>
              <div className="pt-2 border-t border-slate-100">
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  isLoading={isLoggingOut}
                  className="w-full text-rose-600 hover:bg-rose-50 border-rose-200"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Log Out
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col space-y-2">
              <div className="p-3 bg-beige/50 rounded-xl border border-beige-soft mb-1">
                <p className="text-xs text-brand-secondary">Signed in as Citizen</p>
                <p className="text-sm font-bold text-brand-text">{profile?.full_name}</p>
              </div>
              <Link
                href="/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-medium ${
                  isActive("/dashboard") ? "text-sky-600 bg-sky-50 font-semibold" : "text-brand-text"
                }`}
              >
                <LayoutDashboard className="w-5 h-5 text-sky-500" />
                Dashboard
              </Link>
              <Link
                href="/complaints"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-medium ${
                  isActive("/complaints") && !pathname.includes("/new")
                    ? "text-sky-600 bg-sky-50 font-semibold"
                    : "text-brand-text"
                }`}
              >
                <ClipboardList className="w-5 h-5 text-sky-500" />
                Track Complaints
              </Link>
              <Link
                href="/complaints/new"
                onClick={() => setIsMobileMenuOpen(false)}
                className="pt-1"
              >
                <Button variant="primary" className="w-full gap-2">
                  <PlusCircle className="w-5 h-5" />
                  Report Waste
                </Button>
              </Link>
              <div className="pt-2 border-t border-slate-100">
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  isLoading={isLoggingOut}
                  className="w-full text-rose-600 hover:bg-rose-50 border-rose-200"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Log Out
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
