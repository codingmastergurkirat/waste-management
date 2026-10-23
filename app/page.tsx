import Link from "next/link";
import {
  Recycle,
  MapPin,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Trash2,
  Activity,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <div className="flex-1 flex flex-col bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden civic-hero-gradient border-b border-slate-200/90 py-16 sm:py-24 lg:py-28">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Headline & Action */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-900 text-xs sm:text-sm font-semibold shadow-2xs">
                <ShieldCheck className="w-4 h-4 text-emerald-800" />
                <span>Municipal Civic Infrastructure & Operations</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Building Cleaner <br className="hidden sm:inline" />
                <span className="text-emerald-900">Communities</span> Together
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                A streamlined operations platform connecting proactive citizens with
                city municipal teams. Report unattended waste, illegal dumping, and hazardous
                hazards in seconds, and track progress transparently in real time.
              </p>

              {/* CTAs with scalable button effects */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link href="/complaints/new" className="w-full sm:w-auto">
                  <Button variant="primary" size="lg" className="w-full sm:w-auto gap-2">
                    <Trash2 className="w-5 h-5" />
                    Report Waste
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href="/complaints" className="w-full sm:w-auto">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Track Complaints
                  </Button>
                </Link>
              </div>

              {/* Verified Metrics */}
              <div className="pt-8 border-t border-slate-200/80 grid grid-cols-3 gap-6 max-w-md mx-auto lg:mx-0 text-left">
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-emerald-900">100%</p>
                  <p className="text-xs text-slate-500 font-medium">Real-Time Sync</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">24/7</p>
                  <p className="text-xs text-slate-500 font-medium">Citizen Reporting</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-emerald-800">Direct</p>
                  <p className="text-xs text-slate-500 font-medium">Admin Dispatch</p>
                </div>
              </div>
            </div>

            {/* Right Column: Clean Operations Graphic (No glowing dots, no corner badges) */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-md">
                <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-xl border border-slate-200/90 space-y-5 transition-all duration-300 hover:shadow-2xl">
                  {/* Top card element */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-emerald-900 text-white flex items-center justify-center shadow-xs">
                        <Recycle className="w-6 h-6 text-emerald-100" />
                      </div>
                      <div>
                        <h2 className="font-bold text-slate-900 text-base leading-tight">
                          Municipal Dispatch Feed
                        </h2>
                        <p className="text-xs text-slate-500">Live Civic Operations</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                      Synchronized
                    </span>
                  </div>

                  {/* Sample Mock Activity Card - Consistent Colors */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-800 font-semibold">
                        Plastic Waste
                      </span>
                      <span className="text-slate-500 flex items-center gap-1 font-medium">
                        <Clock className="w-3.5 h-3.5 text-slate-400" /> 10m ago
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900">
                      Dumpster overflow near Maple Street School
                    </p>
                    <div className="flex items-center gap-1.5 text-xs text-slate-600">
                      <MapPin className="w-3.5 h-3.5 text-emerald-800 shrink-0" />
                      <span>Maple Avenue, Sector 4</span>
                    </div>
                    <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-200">
                      <span className="text-slate-500">Dispatch Status:</span>
                      <span className="font-semibold text-emerald-900 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        In Progress
                      </span>
                    </div>
                  </div>

                  {/* Operation Stats Mini Grid */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                      <Layers className="w-5 h-5 text-emerald-800 shrink-0" />
                      <div>
                        <p className="text-slate-500 font-medium">Response Crew</p>
                        <p className="font-bold text-slate-900">Vehicle #14 En Route</p>
                      </div>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
                      <Activity className="w-5 h-5 text-emerald-800 shrink-0" />
                      <div>
                        <p className="text-slate-500 font-medium">Resolution Time</p>
                        <p className="font-bold text-slate-900">Under 4 Hours</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Section: How It Works */}
      <section id="how-it-works" className="py-20 bg-white border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Operations Workflow
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
              How Smart Waste Management Operates
            </h2>
            <p className="text-sm sm:text-base text-slate-500">
              A streamlined, accountable process designed to quickly alert municipal
              administrators and ensure transparent tracking from report to cleanup.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="p-8 rounded-2xl bg-slate-50/80 border border-slate-200/90 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg hover:bg-white space-y-4 text-left">
              <div className="w-12 h-12 rounded-xl bg-emerald-900 text-white flex items-center justify-center font-bold text-lg shadow-xs">
                1
              </div>
              <h3 className="text-xl font-bold text-slate-900">Report Waste</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Spot an uncollected container or illegal dumping? Provide the location,
                select the waste category, attach an optional photo, and submit in seconds.
              </p>
              <div className="pt-2 text-xs font-semibold text-emerald-900">
                Household, Plastic, Organic, Hazardous & more
              </div>
            </div>

            {/* Step 2 */}
            <div className="p-8 rounded-2xl bg-slate-50/80 border border-slate-200/90 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg hover:bg-white space-y-4 text-left">
              <div className="w-12 h-12 rounded-xl bg-emerald-900 text-white flex items-center justify-center font-bold text-lg shadow-xs">
                2
              </div>
              <h3 className="text-xl font-bold text-slate-900">Track Progress</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Watch resolution in real time as municipal administrators review your report,
                dispatch clean-up personnel, and provide official action notes.
              </p>
              <div className="pt-2 text-xs font-semibold text-emerald-900">
                Automated database status synchronization
              </div>
            </div>

            {/* Step 3 */}
            <div className="p-8 rounded-2xl bg-slate-50/80 border border-slate-200/90 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-lg hover:bg-white space-y-4 text-left">
              <div className="w-12 h-12 rounded-xl bg-emerald-900 text-white flex items-center justify-center font-bold text-lg shadow-xs">
                3
              </div>
              <h3 className="text-xl font-bold text-slate-900">Resolution Verified</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Once the waste is collected, the complaint is marked Resolved.
                Enjoy clean, safe, and hygienic streets for your entire community.
              </p>
              <div className="pt-2 text-xs font-semibold text-emerald-900">
                Transparent civic accountability
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Action Banner with Scalable Buttons */}
      <section className="py-16 bg-emerald-950 text-white border-t border-emerald-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Ready to collaborate for a cleaner city?
          </h2>
          <p className="text-sm sm:text-base text-emerald-100/90 max-w-xl mx-auto leading-relaxed">
            Register for access to the citizen portal or sign in to track previously
            submitted municipal waste complaints.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/register" className="w-full sm:w-auto">
              <Button
                variant="primary"
                size="lg"
                className="w-full sm:w-auto bg-white text-emerald-950 hover:bg-white hover:shadow-lg border-white"
              >
                Create Citizen Account
              </Button>
            </Link>
            <Link href="/login" className="w-full sm:w-auto">
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto bg-emerald-900/40 text-white border-emerald-700/60 hover:bg-emerald-900/60 hover:border-emerald-600"
              >
                Sign In to Portal
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
