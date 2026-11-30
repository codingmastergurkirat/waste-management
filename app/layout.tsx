import type { Metadata } from "next";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Smart Waste Management | Municipal Civic Operations Platform",
  description:
    "Enterprise-grade civic infrastructure connecting citizens, workers, and municipal teams for real-time waste reporting, dispatch, and resolution tracking.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const publishableKey =
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
    "pk_test_ZXhhbXBsZS5jbGVyay5hY2NvdW50cy5kZXYk";

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      signInFallbackRedirectUrl="/auth-redirect"
      signUpFallbackRedirectUrl="/auth-redirect"
      appearance={{
        variables: {
          colorPrimary: "#14532D",
          fontFamily: "Inter, sans-serif",
          borderRadius: "0.75rem",
        },
        elements: {
          card: "shadow-xl border border-slate-200 rounded-2xl",
          formButtonPrimary:
            "bg-emerald-900 hover:bg-emerald-800 text-white font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98]",
          footerActionLink: "text-emerald-900 hover:text-emerald-950 font-semibold",
        },
      }}
    >
      <html lang="en" className="scroll-smooth">
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link
            rel="preconnect"
            href="https://fonts.gstatic.com"
            crossOrigin="anonymous"
          />
          <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
            rel="stylesheet"
          />
        </head>
        <body className="flex flex-col min-h-screen font-sans bg-slate-50 text-slate-900">
          <Navbar />
          <main className="flex-1 flex flex-col">{children}</main>
          <Footer />
        </body>
      </html>
    </ClerkProvider>
  );
}
