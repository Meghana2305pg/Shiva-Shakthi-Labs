"use client";

import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Users, Briefcase, Heart, User, LogIn, LogOut } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { signOut } from "@/services/auth";
import { useEffect, useState } from "react";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const newUser = session?.user || null;
      setUser((prev: any) => prev?.id === newUser?.id ? prev : newUser);
    });

    return () => subscription.unsubscribe();
  }, []);

  const displayName = user
    ? user.user_metadata?.full_name || user.email?.split("@")[0] || "User"
    : "";

  const navItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/connect", icon: Users, label: "Connect" },
    { href: "/grow", icon: Briefcase, label: "Grow" },
    { href: "/find", icon: Heart, label: "Resources" },
  ];

  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-[#F4F7F9] text-slate-900 flex flex-col relative`}>
        {/* Desktop Top Navigation */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 bg-white/70 backdrop-blur-xl border-b border-white/40 sticky top-0 z-50 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-500 text-white rounded-full flex items-center justify-center font-bold text-lg shadow-inner">NI</div>
            <div>
              <h1 className="font-bold text-lg leading-tight tracking-tight text-slate-800">NextIdentity</h1>
              <p className="text-[11px] text-slate-500 font-medium">Your safe space 🌈</p>
            </div>
          </div>

          <nav className="flex items-center gap-3">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm transition-all ${isActive ? "bg-teal-50 text-teal-700 shadow-sm" : "text-slate-600 hover:bg-slate-100"
                    }`}
                >
                  <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.5 : 2} /> {item.label}
                </Link>
              );
            })}
          </nav>

          {user ? (
            <div className="flex items-center gap-4">
              <Link href="/profile" className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer">
                <div className="w-6 h-6 bg-teal-600 text-white rounded-full flex items-center justify-center font-bold text-xs uppercase">
                  {displayName.charAt(0)}
                </div>
                <span className="text-sm font-semibold text-slate-700">{displayName}</span>
              </Link>
              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-full font-bold text-sm transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link
                href="/auth/signin"
                className="flex items-center gap-2 px-6 py-2.5 bg-teal-50/50 text-teal-700 hover:bg-teal-100/50 rounded-full font-bold text-sm transition-all border border-teal-100 shadow-sm cursor-pointer"
              >
                Sign In <LogIn className="w-4 h-4" />
              </Link>
              <Link
                href="/auth/signup"
                className="flex items-center gap-2 px-6 py-2.5 bg-teal-600 text-white hover:bg-teal-500 rounded-full font-bold text-sm transition-all shadow-sm shadow-teal-500/20 cursor-pointer"
              >
                Sign Up
              </Link>
            </div>
          )}
        </header>

        {/* Main Content */}
        <main className="flex-1 w-full mx-auto pb-24 md:pb-12 h-full">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 w-full bg-white z-[100] shadow-[0_-4px_24px_rgba(0,0,0,0.06)] rounded-t-3xl border-t border-slate-100 overflow-hidden">
          <div className="h-1 w-full bg-gradient-to-r from-red-500 via-yellow-400 via-green-500 via-blue-500 to-purple-500" />
          <div className="flex justify-between items-center px-6 py-3">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col items-center gap-1.5 transition-all w-16 ${isActive ? "text-teal-600" : "text-slate-400"}`}
                >
                  <div className={`p-2.5 rounded-2xl transition-all ${isActive ? "bg-teal-50 scale-110" : "hover:bg-slate-50"}`}>
                    <Icon className="w-6 h-6" strokeWidth={isActive ? 2.5 : 2} />
                  </div>
                  <span className={`text-[10px] ${isActive ? "font-bold" : "font-medium"}`}>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </body>
    </html>
  );
}