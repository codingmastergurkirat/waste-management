"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useUser, useClerk } from "@clerk/nextjs";
import { UserRole } from "@/types/database.types";
import {
  Recycle,
  Menu,
  X,
  PlusCircle,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  HardHat,
  Users,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  const { isSignedIn, isLoaded, user } = useUser();
  const { signOut } = useClerk();
  const [role, setRole] = React.useState<UserRole>("citizen");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Sync with database to get the user's role
  React.useEffect(() => {
    let isMounted = true;

    async function syncRole() {
      if (!isSignedIn) {
        setRole("citizen");
        return;
      }

      // Check client-side publicMetadata first for immediate response
      if (user?.publicMetadata?.role) {
        setRole(user.publicMetadata.role as UserRole);
      }

      try {
        const res = await fetch("/api/clerk/sync");
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.role) {
            setRole(data.role as UserRole);
          }
        }
      } catch (err) {
        console.error("Failed to sync user role:", err);
      }
    }

    if (isLoaded) {
      syncRole();
    }

    return () => {
      isMounted = false;
    };
  }, [isSignedIn, isLoaded, user]);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await signOut(() => router.push("/"));
    } catch (err) {
      console.error("Logout error", err);
    } finally {
      setIsLoggingOut(false);
      setIsMobileMenuOpen(false);
    }
  };

  const isAdmin = role === "admin";
  const isWorker = role === "worker";

  const getHomeLink = () => {
    if (!isSignedIn) return "/";
    if (isAdmin) return "/admin";
    if (isWorker) return "/worker";
    return "/dashboard";
  };

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname.startsWith(path)) return true;
    return false;
  };

  const displayName =
    user?.fullName ||
    user?.firstName ||
    user?.emailAddresses[0]?.emailAddress?.split("@")[0] ||
    (isAdmin ? "Admin" : isWorker ? "Worker" : "Citizen");

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo & Brand */}
          <Link href={getHomeLink()} className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-emerald-900 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform duration-200">
              <Recycle className="w-5 h-5 text-emerald-100" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-lg sm:text-xl tracking-tight text-slate-900 leading-none flex items-center gap-1.5">
                Smart Waste
                {isAdmin && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                    Admin
                  </span>
                )}
                {isWorker && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                    Worker
                  </span>
                )}
              </span>
              <span className="text-[11px] text-slate-500 tracking-wider uppercase font-semibold">
                Municipal Operations
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1 lg:gap-2">
            {!isLoaded ? (
              <div className="h-9 w-40 bg-slate-100 animate-pulse rounded-lg" />
            ) : !isSignedIn ? (
              <>
                <Link
                  href="/"
                  className={`px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive("/")
                      ? "text-emerald-900 bg-emerald-50"
                      : "text-slate-700 hover:text-emerald-900 hover:bg-slate-50"
                  }`}
                >
                  Home
                </Link>
                <Link
                  href="/#how-it-works"
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-emerald-900 hover:bg-slate-50 transition-colors"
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
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    pathname === "/admin"
                      ? "text-emerald-900 bg-emerald-50"
                      : "text-slate-700 hover:text-emerald-900 hover:bg-slate-50"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-800" />
                  Admin Dashboard
                </Link>
                <Link
                  href="/admin/workers"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    pathname.startsWith("/admin/workers")
                      ? "text-emerald-900 bg-emerald-50"
                      : "text-slate-700 hover:text-emerald-900 hover:bg-slate-50"
                  }`}
                >
                  <Users className="w-4 h-4 text-emerald-800" />
                  Manage Workers
                </Link>
                <div className="h-5 w-px bg-slate-200 mx-2" />
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-800" />
                    <span className="truncate max-w-[120px]">{displayName}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    isLoading={isLoggingOut}
                    className="text-slate-600 hover:text-rose-700 hover:bg-rose-50"
                  >
                    <LogOut className="w-4 h-4 mr-1.5" />
                    Log Out
                  </Button>
                </div>
              </>
            ) : isWorker ? (
              <>
                <Link
                  href="/worker"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive("/worker")
                      ? "text-emerald-900 bg-emerald-50"
                      : "text-slate-700 hover:text-emerald-900 hover:bg-slate-50"
                  }`}
                >
                  <HardHat className="w-4 h-4 text-amber-700" />
                  My Tasks
                </Link>
                <div className="h-5 w-px bg-slate-200 mx-2" />
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                    <HardHat className="w-3.5 h-3.5 text-amber-700" />
                    <span className="truncate max-w-[120px]">{displayName}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    isLoading={isLoggingOut}
                    className="text-slate-600 hover:text-rose-700 hover:bg-rose-50"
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
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive("/dashboard")
                      ? "text-emerald-900 bg-emerald-50"
                      : "text-slate-700 hover:text-emerald-900 hover:bg-slate-50"
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 text-emerald-800" />
                  Dashboard
                </Link>
                <Link
                  href="/complaints"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                    isActive("/complaints") && !pathname.includes("/new")
                      ? "text-emerald-900 bg-emerald-50"
                      : "text-slate-700 hover:text-emerald-900 hover:bg-slate-50"
                  }`}
                >
                  <ClipboardList className="w-4 h-4 text-emerald-800" />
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
                  <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 truncate max-w-[120px]">
                    {displayName}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    isLoading={isLoggingOut}
                    className="text-slate-600 hover:text-rose-700 hover:bg-rose-50"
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
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 text-slate-800" />
              ) : (
                <Menu className="w-6 h-6 text-slate-800" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3 shadow-lg animate-in slide-in-from-top duration-200">
          {!isSignedIn ? (
            <div className="flex flex-col space-y-2">
              <Link
                href="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-base font-semibold text-slate-800 hover:bg-slate-50"
              >
                Home
              </Link>
              <Link
                href="/#how-it-works"
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg text-base font-semibold text-slate-800 hover:bg-slate-50"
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
                  <p className="text-xs text-slate-500 font-medium">Administrator</p>
                  <p className="text-sm font-bold text-slate-900">{displayName}</p>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                  Admin
                </span>
              </div>
              <Link
                href="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-semibold ${
                  pathname === "/admin" ? "text-emerald-900 bg-emerald-50" : "text-slate-800"
                }`}
              >
                <ShieldCheck className="w-5 h-5 text-emerald-800" />
                Admin Dashboard
              </Link>
              <Link
                href="/admin/workers"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-semibold ${
                  pathname.startsWith("/admin/workers") ? "text-emerald-900 bg-emerald-50" : "text-slate-800"
                }`}
              >
                <Users className="w-5 h-5 text-emerald-800" />
                Manage Workers
              </Link>
              <div className="pt-2 border-t border-slate-100">
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  isLoading={isLoggingOut}
                  className="w-full text-rose-700 hover:bg-rose-50 border-rose-200"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Log Out
                </Button>
              </div>
            </div>
          ) : isWorker ? (
            <div className="flex flex-col space-y-2">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 mb-1 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-medium">Field Operations</p>
                  <p className="text-sm font-bold text-slate-900">{displayName}</p>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                  Worker
                </span>
              </div>
              <Link
                href="/worker"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-semibold ${
                  isActive("/worker") ? "text-emerald-900 bg-emerald-50" : "text-slate-800"
                }`}
              >
                <HardHat className="w-5 h-5 text-amber-700" />
                My Tasks
              </Link>
              <div className="pt-2 border-t border-slate-100">
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  isLoading={isLoggingOut}
                  className="w-full text-rose-700 hover:bg-rose-50 border-rose-200"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Log Out
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col space-y-2">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 mb-1">
                <p className="text-xs text-slate-500 font-medium">Signed in as Citizen</p>
                <p className="text-sm font-bold text-slate-900">{displayName}</p>
              </div>
              <Link
                href="/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-semibold ${
                  isActive("/dashboard") ? "text-emerald-900 bg-emerald-50" : "text-slate-800"
                }`}
              >
                <LayoutDashboard className="w-5 h-5 text-emerald-800" />
                Dashboard
              </Link>
              <Link
                href="/complaints"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-base font-semibold ${
                  isActive("/complaints") && !pathname.includes("/new")
                    ? "text-emerald-900 bg-emerald-50"
                    : "text-slate-800"
                }`}
              >
                <ClipboardList className="w-5 h-5 text-emerald-800" />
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
                  className="w-full text-rose-700 hover:bg-rose-50 border-rose-200"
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
