import * as React from "react";
import Link from "next/link";
import { Recycle, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-900 flex items-center justify-center text-white">
                <Recycle className="w-4 h-4 text-emerald-100" />
              </div>
              <span className="font-bold text-lg text-slate-900 tracking-tight">
                Smart Waste Management
              </span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed max-w-sm">
              Scalable municipal civic infrastructure connecting citizens with public
              works departments for responsive reporting, dispatch, and resolution.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Navigation
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>
                <Link href="/" className="hover:text-emerald-900 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-emerald-900 transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-emerald-900 transition-colors">
                  Citizen Portal Registration
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-emerald-900 transition-colors">
                  Authorized Sign In
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform Standards */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Operations & Standards
            </h4>
            <p className="text-sm text-slate-500 leading-relaxed">
              Standardized waste classifications, real-time database synchronization,
              and strict data isolation under Row Level Security.
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs font-medium text-emerald-900">
              <ShieldCheck className="w-4 h-4 text-emerald-800" />
              <span>Verified Municipal Service Platform</span>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>© {new Date().getFullYear()} Smart Waste Management Platform. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
              Operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
