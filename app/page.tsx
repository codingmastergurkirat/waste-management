import Link from "next/link";
import {
  Recycle,
  MapPin,
  Clock,
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  TreePine,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <div className="flex-1 flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden eco-gradient-hero border-b border-beige-soft/80 py-16 sm:py-24 lg:py-28">
        {/* Background decorative elements */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-sky-200/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 w-80 h-80 bg-beige-soft/60 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Headline & Action */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 border border-sky-200 text-sky-800 text-xs sm:text-sm font-medium shadow-xs">
                <Sparkles className="w-4 h-4 text-sky-500" />
                <span>Civic Technology for Smarter Cities</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-brand-text leading-tight sm:leading-none">
                Building Cleaner <br className="hidden sm:inline" />
                <span className="text-sky-600 underline decoration-sky-300 decoration-wavy decoration-2">
                  Communities
                </span>{" "}
                Together
              </h1>

              <p className="text-base sm:text-lg text-brand-secondary leading-relaxed max-w-2xl mx-auto lg:mx-0">
                A simple, direct platform connecting proactive citizens with municipal
                teams. Report unattended trash, illegal dumping, and hazardous waste in
                seconds, and monitor resolution in real time.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link href="/complaints/new" className="w-full sm:w-auto">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto gap-2">
                    <Trash2 className="w-5 h-5" />
                    Report Waste
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/complaints" className="w-full sm:w-auto">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                    Track Complaints
                  </Button>
                </Link>
              </div>

              {/* Quick trust metrics */}
              <div className="pt-6 border-t border-slate-200/60 grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0 text-left">
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-sky-700">100%</p>
                  <p className="text-xs text-brand-secondary font-medium">Transparent Tracking</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-brand-text">24/7</p>
                  <p className="text-xs text-brand-secondary font-medium">Citizen Reporting</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-bold text-emerald-600">Fast</p>
                  <p className="text-xs text-brand-secondary font-medium">Admin Dispatch</p>
                </div>
              </div>
            </div>

            {/* Right Column: Visual / Environmental Graphic */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-md">
                {/* Decorative border container */}
                <div className="relative bg-white/90 backdrop-blur-sm rounded-3xl p-6 sm:p-8 shadow-xl border border-beige-soft space-y-6">
                  {/* Top card element */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-sky-500 text-white flex items-center justify-center shadow-md">
                        <Recycle className="w-7 h-7" />
                      </div>
                      <div>
                        <h2 className="font-bold text-brand-text text-base">Civic Waste Portal</h2>
                        <p className="text-xs text-brand-secondary">Real-Time Municipal Sync</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                      Active
                    </span>
                  </div>

                  {/* Sample Mock Activity Card */}
                  <div className="p-4 rounded-2xl bg-cream border border-beige-soft/90 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2 py-0.5 rounded bg-cyan-100 text-cyan-800 font-semibold">
                        Plastic Waste
                      </span>
                      <span className="text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> 10m ago
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-brand-text">
                      Dumpster overflow near Maple Street School
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-brand-secondary">
                      <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      <span>Maple Avenue, Sector 4</span>
                    </div>
                    <div className="pt-2 flex items-center justify-between text-xs border-t border-beige-soft">
                      <span className="text-brand-secondary">Status:</span>
                      <span className="font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                        In Progress
                      </span>
                    </div>
                  </div>

                  {/* Eco Stats Mini Grid */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-sky-50/70 border border-sky-100 flex items-center gap-2.5">
                      <TreePine className="w-5 h-5 text-emerald-600 shrink-0" />
                      <div>
                        <p className="text-slate-500">Eco Impact</p>
                        <p className="font-bold text-sky-900">Cleaner Streets</p>
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-beige/60 border border-beige-soft flex items-center gap-2.5">
                      <ShieldAlert className="w-5 h-5 text-sky-600 shrink-0" />
                      <div>
                        <p className="text-slate-500">Response</p>
                        <p className="font-bold text-brand-text">Fast Resolution</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Eco Pill badge */}
                <div className="absolute -bottom-4 -left-4 sm:-bottom-5 sm:-left-6 bg-white px-4 py-2.5 rounded-2xl shadow-lg border border-slate-100 flex items-center gap-2 text-xs font-semibold text-brand-text">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Realtime Updates Enabled</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Section: How It Works */}
      <section id="how-it-works" className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-600 bg-sky-50 px-3 py-1 rounded-full border border-sky-200">
              Simple 3-Step Workflow
            </span>
            <h2 className="text-2xl sm:text-4xl font-bold text-brand-text">
              How Smart Waste Management Works
            </h2>
            <p className="text-sm sm:text-base text-brand-secondary">
              A hassle-free process designed to quickly alert municipal administrators
              and ensure accountability from report to cleanup.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Step 1 */}
            <div className="p-7 rounded-2xl bg-cream border border-beige-soft hover:shadow-md transition-all duration-200 space-y-4 text-left">
              <div className="w-12 h-12 rounded-xl bg-sky-500 text-white flex items-center justify-center font-bold text-xl shadow-xs">
                1
              </div>
              <h3 className="text-xl font-bold text-brand-text">Report Waste</h3>
              <p className="text-sm text-brand-secondary leading-relaxed">
                Notice an uncollected bin or illegal dump? Provide the location, choose
                the waste category, attach an optional photo, and submit in seconds.
              </p>
              <div className="pt-2 text-xs font-medium text-sky-600 flex items-center gap-1">
                <span>Household, Plastic, Organic & more</span>
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-7 rounded-2xl bg-cream border border-beige-soft hover:shadow-md transition-all duration-200 space-y-4 text-left">
              <div className="w-12 h-12 rounded-xl bg-sky-600 text-white flex items-center justify-center font-bold text-xl shadow-xs">
                2
              </div>
              <h3 className="text-xl font-bold text-brand-text">Track Progress</h3>
              <p className="text-sm text-brand-secondary leading-relaxed">
                Stay updated as city administrators review your complaint, dispatch
                clean-up crews, and leave official progress remarks.
              </p>
              <div className="pt-2 text-xs font-medium text-sky-600 flex items-center gap-1">
                <span>Live Realtime status synchronization</span>
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-7 rounded-2xl bg-cream border border-beige-soft hover:shadow-md transition-all duration-200 space-y-4 text-left">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-xl shadow-xs">
                3
              </div>
              <h3 className="text-xl font-bold text-brand-text">Cleaner Community</h3>
              <p className="text-sm text-brand-secondary leading-relaxed">
                Once the waste is collected and cleared, the complaint is marked
                Resolved. Enjoy cleaner, healthier streets and shared civic pride.
              </p>
              <div className="pt-2 text-xs font-medium text-emerald-600 flex items-center gap-1">
                <span>Civic responsibility made easy</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Action Banner */}
      <section className="py-12 bg-sky-50 border-t border-b border-sky-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-5">
          <h2 className="text-2xl sm:text-3xl font-bold text-sky-950">
            Ready to make a positive impact in your neighborhood?
          </h2>
          <p className="text-sm sm:text-base text-sky-800 max-w-xl mx-auto">
            Join other citizens who care about clean streets, sustainable waste handling,
            and fast municipal resolution.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/register" className="w-full sm:w-auto">
              <Button variant="primary" size="lg" className="w-full sm:w-auto">
                Create Free Citizen Account
              </Button>
            </Link>
            <Link href="/login" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-white">
                Log In to Existing Account
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
