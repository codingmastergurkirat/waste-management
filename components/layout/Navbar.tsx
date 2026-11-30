"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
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
  User as UserIcon,
  LogIn,
  UserPlus,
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

  // Sync role from database when signed in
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

    if (isLoaded && isSignedIn) {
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
    (isAdmin ? "Administrator" : isWorker ? "Field Worker" : "Citizen");

  const avatarUrl = user?.imageUrl;
  const initialLetter = displayName.charAt(0).toUpperCase();

  // Profile icon component
  const ProfileAvatar = () => {
    if (avatarUrl) {
      return (
        <div className="relative w-8 h-8 rounded-full overflow-hidden border-2 border-emerald-800 shadow-2xs shrink-0">
          <Image
            src={avatarUrl}
            alt={displayName}
            fill
            className="object-cover"
            sizes="32px"
          />
        </div>
      );
    }

    return (
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white shadow-2xs shrink-0 ${
          isAdmin
            ? "bg-emerald-900 border border-emerald-700"
            : isWorker
            ? "bg-amber-600 border border-amber-500"
            : "bg-emerald-800 border border-emerald-600"
        }`}
      >
        {isAdmin ? (
          <ShieldCheck className="w-4 h-4 text-emerald-100" />
        ) : isWorker ? (
          <HardHat className="w-4 h-4 text-amber-100" />
        ) : (
          <UserIcon className="w-4 h-4 text-emerald-100" />
        )}
      </div>
    );
  };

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
                {isSignedIn && isAdmin && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                    Admin
                  </span>
                )}
                {isSignedIn && isWorker && (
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
            {!isSignedIn ? (
              /* Public / Logged-out navigation: Always shows Login and Register */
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
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <LogIn className="w-4 h-4 text-emerald-800" />
                    <span>Log In</span>
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="primary" size="sm" className="gap-1.5">
                    <UserPlus className="w-4 h-4" />
                    <span>Register</span>
                  </Button>
                </Link>
              </>
            ) : isAdmin ? (
              /* Administrator navigation: Login/Register removed, Profile + Logout shown */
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

                {/* Profile Section + Logout Button */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <ProfileAvatar />
                    <div className="flex flex-col text-left">
                      <span className="font-bold text-slate-900 truncate max-w-[120px] leading-tight">
                        {displayName}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">
                        Administrator
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    isLoading={isLoggingOut}
                    className="text-slate-600 hover:text-rose-700 hover:bg-rose-50 gap-1.5"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </Button>
                </div>
              </>
            ) : isWorker ? (
              /* Field Worker navigation: Login/Register removed, Profile + Logout shown */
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

                {/* Profile Section + Logout Button */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <ProfileAvatar />
                    <div className="flex flex-col text-left">
                      <span className="font-bold text-slate-900 truncate max-w-[120px] leading-tight">
                        {displayName}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-amber-700 tracking-wider">
                        Field Worker
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    isLoading={isLoggingOut}
                    className="text-slate-600 hover:text-rose-700 hover:bg-rose-50 gap-1.5"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </Button>
                </div>
              </>
            ) : (
              /* Citizen navigation: Login/Register removed, Profile + Logout shown */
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
                    <span>Report Waste</span>
                  </Button>
                </Link>
                <div className="h-5 w-px bg-slate-200 mx-2" />

                {/* Profile Section + Logout Button */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <ProfileAvatar />
                    <div className="flex flex-col text-left">
                      <span className="font-bold text-slate-900 truncate max-w-[120px] leading-tight">
                        {displayName}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">
                        Citizen
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    isLoading={isLoggingOut}
                    className="text-slate-600 hover:text-rose-700 hover:bg-rose-50 gap-1.5"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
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
            /* Mobile logged-out: Login & Register clearly shown */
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
                  <Button variant="outline" className="w-full gap-2">
                    <LogIn className="w-4 h-4" />
                    Log In
                  </Button>
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full"
                >
                  <Button variant="primary" className="w-full gap-2">
                    <UserPlus className="w-4 h-4" />
                    Register
                  </Button>
                </Link>
              </div>
            </div>
          ) : isAdmin ? (
            /* Mobile Admin: Login/Register removed, Profile + Logout shown */
            <div className="flex flex-col space-y-2">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 mb-1 flex items-center gap-3">
                <ProfileAvatar />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{displayName}</p>
                  <p className="text-xs text-slate-500 truncate">{user?.emailAddresses[0]?.emailAddress}</p>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 shrink-0">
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
                  className="w-full text-rose-700 hover:bg-rose-50 border-rose-200 gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Log Out
                </Button>
              </div>
            </div>
          ) : isWorker ? (
            /* Mobile Worker: Login/Register removed, Profile + Logout shown */
            <div className="flex flex-col space-y-2">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 mb-1 flex items-center gap-3">
                <ProfileAvatar />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{displayName}</p>
                  <p className="text-xs text-slate-500 truncate">{user?.emailAddresses[0]?.emailAddress}</p>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 shrink-0">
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
                  className="w-full text-rose-700 hover:bg-rose-50 border-rose-200 gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Log Out
                </Button>
              </div>
            </div>
          ) : (
            /* Mobile Citizen: Login/Register removed, Profile + Logout shown */
            <div className="flex flex-col space-y-2">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 mb-1 flex items-center gap-3">
                <ProfileAvatar />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{displayName}</p>
                  <p className="text-xs text-slate-500 truncate">{user?.emailAddresses[0]?.emailAddress}</p>
                </div>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 shrink-0">
                  Citizen
                </span>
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
                  className="w-full text-rose-700 hover:bg-rose-50 border-rose-200 gap-2"
                >
                  <LogOut className="w-4 h-4" />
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
