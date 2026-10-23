import * as React from "react";
import Link from "next/link";
import { Recycle, Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-white border-t border-beige-soft/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center text-white">
                <Recycle className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg text-brand-text">
                Smart Waste Management
              </span>
            </div>
            <p className="text-sm text-brand-secondary leading-relaxed max-w-sm">
              Empowering citizens and municipal administrations to collaborate for
              cleaner, greener, and sustainable urban communities.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-brand-text uppercase tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-2 text-sm text-brand-secondary">
              <li>
                <Link href="/" className="hover:text-sky-600 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-sky-600 transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-sky-600 transition-colors">
                  Citizen Registration
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-sky-600 transition-colors">
                  Portal Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Waste Categories & Project Info */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-brand-text uppercase tracking-wider">
              College Project Scope
            </h4>
            <p className="text-sm text-brand-secondary leading-relaxed">
              Demonstrating modern civic tech architecture with Next.js App Router,
              Supabase Auth, PostgreSQL, Realtime Synchronization, and Tailwind CSS.
            </p>
            <div className="pt-2 flex items-center gap-1.5 text-xs text-brand-secondary">
              <span>Crafted for cleaner neighborhoods</span>
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-brand-secondary gap-3">
          <p>© {new Date().getFullYear()} Smart Waste Management. Academic Demonstration.</p>
          <p className="flex items-center gap-4">
            <span>Sky Blue & Cream Palette</span>
            <span>•</span>
            <span>Share Tech Typography</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
