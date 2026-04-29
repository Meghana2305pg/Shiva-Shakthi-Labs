"use client";

import { useState, useEffect } from "react";
import {
  MapPin, Compass, Phone, Shield, ChevronRight,
  Heart, Scale, Home, PhoneCall, CheckCircle,
  Globe, MessageCircle, Bot, ChevronLeft,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

// ─── Types ────────────────────────────────────────────────────
type Resource = {
  id: string;
  title: string;
  category: string;
  sub_category: string | null;
  city: string | null;
  description: string | null;
  contact_phone: string | null;
  contact_whatsapp: string | null;
  website: string | null;
  verified: boolean;
  source: string | null;
};

type Category = "healthcare" | "legal" | "safe_spaces" | "helplines";

type SubOption = { value: string; label: string };

// ─── Category config ──────────────────────────────────────────
const CATEGORIES: {
  value: Category;
  label: string;
  emoji: string;
  Icon: any;
  color: string;
  bg: string;
  border: string;
  subs: SubOption[];
}[] = [
    {
      value: "healthcare",
      label: "Healthcare",
      emoji: "🏥",
      Icon: Heart,
      color: "text-rose-600",
      bg: "bg-rose-50",
      border: "border-rose-100",
      subs: [
        { value: "mental_health", label: "Mental Health" },
        { value: "hormone_therapy", label: "Hormone Therapy" },
        { value: "general_doctor", label: "General Doctor" },
      ],
    },
    {
      value: "legal",
      label: "Legal",
      emoji: "⚖️",
      Icon: Scale,
      color: "text-amber-600",
      bg: "bg-amber-50",
      border: "border-amber-100",
      subs: [
        { value: "name_change", label: "Name Change" },
        { value: "id_correction", label: "ID Correction" },
        { value: "legal_rights", label: "Legal Rights" },
      ],
    },
    {
      value: "safe_spaces",
      label: "Safe Spaces",
      emoji: "🏠",
      Icon: Home,
      color: "text-teal-600",
      bg: "bg-teal-50",
      border: "border-teal-100",
      subs: [
        { value: "nearby", label: "Nearby Spaces" },
        { value: "online", label: "Online Spaces" },
      ],
    },
    {
      value: "helplines",
      label: "Helplines",
      emoji: "📞",
      Icon: PhoneCall,
      color: "text-purple-600",
      bg: "bg-purple-50",
      border: "border-purple-100",
      subs: [],  // shown directly, no sub-filter needed
    },
  ];

// ─── Component ────────────────────────────────────────────────
export default function FindPage() {
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [activeSub, setActiveSub] = useState<string | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(false);
  const [userCity, setUserCity] = useState<string | null>(null);
  const [filteredByCity, setFilteredByCity] = useState(false);

  // ── Load user city from profile ───────────────────────────
  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: profile } = await supabase
        .from("profiles")
        .select("city")
        .eq("id", data.user.id)
        .single();
      if (profile?.city) setUserCity(profile.city);
    });
  }, []);

  // ── Fetch when category or sub changes ────────────────────
  useEffect(() => {
    if (!activeCategory) { setResources([]); return; }
    fetchResources(activeCategory, activeSub);
  }, [activeCategory, activeSub, userCity]);

  async function fetchResources(category: Category, sub: string | null) {
    setLoading(true);

    let query = supabase
      .from("resources")
      .select("*")
      .eq("category", category)
      .order("verified", { ascending: false });

    if (sub) query = query.eq("sub_category", sub);

    // Try city-filtered first
    if (userCity) {
      const { data: cityData } = await query
        .or(`city.eq.${userCity},city.is.null`);

      if (cityData && cityData.length > 0) {
        setResources(cityData as Resource[]);
        setFilteredByCity(true);
        setLoading(false);
        return;
      }
    }

    // Fallback: all cities
    const { data, error } = await query;
    if (error) console.error("fetchResources error:", error);
    setResources((data as Resource[]) ?? []);
    setFilteredByCity(false);
    setLoading(false);
  }

  function selectCategory(cat: Category) {
    setActiveCategory(cat);
    setActiveSub(null);
    // Helplines have no sub-categories — show directly
  }

  function goBack() {
    if (activeSub) {
      setActiveSub(null);
    } else {
      setActiveCategory(null);
      setResources([]);
    }
  }

  const activeCatConfig = CATEGORIES.find(c => c.value === activeCategory);

  // ─── Render ────────────────────────────────────────────────
  return (
    <div className="w-full relative min-h-screen pb-32">
      <div className="absolute inset-0 bg-[#F4F7F9] -z-10 fixed" />

      <div className="w-full max-w-4xl mx-auto flex flex-col gap-8 px-6 md:px-12 pt-8 md:pt-16">

        {/* Header */}
        <div className="space-y-4 max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight">Find Places 🗺️</h1>
          <p className="text-lg text-slate-600 font-medium">Verified safe spaces, clinics, and resources near you.</p>
        </div>

        {/* Quick Help strip */}
        <div className="flex flex-wrap gap-3">
          <a 
            href="tel:9152987821"
            className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-2xl text-slate-700 font-bold text-sm shadow-sm hover:border-teal-300 hover:bg-teal-50 transition-all"
          >
            <Phone className="w-4 h-4 text-teal-600" strokeWidth={2.5} />
            Call Helpline
          </a>

          <a 
            href="/support"
            className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-2xl text-slate-700 font-bold text-sm shadow-sm hover:border-purple-300 hover:bg-purple-50 transition-all"
          >
            <Bot className="w-4 h-4 text-purple-600" strokeWidth={2.5} />
            Talk to AI
          </a>
          {userCity && (
        <div className="flex items-center gap-2 px-4 py-2.5 bg-teal-50 border border-teal-100 rounded-2xl text-teal-700 font-bold text-sm ml-auto">
          <MapPin className="w-4 h-4" strokeWidth={2.5} />
          {filteredByCity ? `Showing results in ${userCity}` : `Showing all results`}
        </div>
      )}
    </div>

        {/* Map */ }
  <div className="w-full h-72 bg-slate-200 border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden relative">
    <iframe
      src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d241316.64332304917!2d72.74109789965023!3d19.082522325324024!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c6306644edc1%3A0x5da4ed8f8d648c69!2sMumbai%2C%20Maharashtra!5e0!3m2!1sen!2sin!4v1716300000000!5m2!1sen!2sin"
      width="100%"
      height="100%"
      style={{ border: 0 }}
      allowFullScreen
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      className="absolute inset-0"
    />
  </div>

  {/* ── Category grid (shown when nothing selected) ── */ }
  {
    !activeCategory && (
      <div className="w-full flex flex-col gap-4">
        <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
          <Shield className="w-6 h-6 text-teal-600" /> What do you need?
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {CATEGORIES.map(cat => {
            const Icon = cat.Icon;
            return (
              <button
                key={cat.value}
                onClick={() => selectCategory(cat.value)}
                className={`bg-white border ${cat.border} rounded-[2rem] p-6 flex flex-col items-center justify-center text-center gap-3 shadow-sm hover:shadow-md transition-all group cursor-pointer`}
              >
                <div className={`w-14 h-14 rounded-2xl ${cat.bg} flex items-center justify-center border ${cat.border} group-hover:scale-105 transition-transform`}>
                  <Icon className={`w-7 h-7 ${cat.color}`} strokeWidth={2.5} />
                </div>
                <span className="text-slate-800 font-bold text-base leading-tight">
                  {cat.emoji} {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    )
  }

  {/* ── Sub-category picker (healthcare / legal / safe_spaces) ── */ }
  {
    activeCategory && activeCatConfig && activeCatConfig.subs.length > 0 && !activeSub && (
      <div className="w-full flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={goBack}
            className="flex items-center gap-1.5 text-sm font-bold text-slate-400 hover:text-slate-700 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">
            {activeCatConfig.emoji} {activeCatConfig.label}
          </h2>
        </div>
        <div className="flex flex-col gap-3">
          {activeCatConfig.subs.map(sub => (
            <button
              key={sub.value}
              onClick={() => setActiveSub(sub.value)}
              className={`bg-white border ${activeCatConfig.border} rounded-[2rem] px-6 py-5 flex items-center justify-between shadow-sm hover:shadow-md transition-all group`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl ${activeCatConfig.bg} flex items-center justify-center border ${activeCatConfig.border}`}>
                  <Compass className={`w-6 h-6 ${activeCatConfig.color}`} strokeWidth={2.5} />
                </div>
                <span className="text-slate-800 font-bold text-lg">{sub.label}</span>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-slate-700 transition-colors" strokeWidth={2.5} />
            </button>
          ))}
          {/* Also allow "Show all" */}
          <button
            onClick={() => setActiveSub("_all")}
            className="bg-slate-50 border border-slate-200 rounded-[2rem] px-6 py-4 flex items-center justify-between hover:bg-white transition-all group"
          >
            <span className="text-slate-500 font-bold text-base">Show all {activeCatConfig.label}</span>
            <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-slate-500 transition-colors" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    )
  }

  {/* ── Results list ── */ }
  {
    activeCategory && (activeSub || activeCatConfig?.subs.length === 0) && (
      <div className="w-full flex flex-col gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={goBack}
            className="flex items-center gap-1.5 text-sm font-bold text-slate-400 hover:text-slate-700 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <Shield className="w-6 h-6 text-teal-600" />
            {activeCatConfig?.emoji}{" "}
            {activeSub && activeSub !== "_all"
              ? activeCatConfig?.subs.find(s => s.value === activeSub)?.label
              : activeCatConfig?.label}
          </h2>
          {userCity && filteredByCity && (
            <span className="text-xs font-bold bg-teal-50 text-teal-600 border border-teal-100 px-3 py-1 rounded-full">
              📍 {userCity}
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex flex-col gap-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white border border-slate-100 rounded-[2rem] p-6 animate-pulse">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100" />
                  <div className="flex flex-col gap-2 flex-1">
                    <div className="h-4 bg-slate-100 rounded-full w-48" />
                    <div className="h-3 bg-slate-100 rounded-full w-32" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : resources.length === 0 ? (
          <div className="bg-white border border-slate-100 rounded-[2rem] p-10 text-center shadow-sm">
            <p className="text-4xl mb-3">🔍</p>
            <p className="text-slate-500 font-bold text-lg">No results found</p>
            <p className="text-slate-400 text-sm mt-1">Try a different category or check back later.</p>
          </div>
        ) : (
          resources.map(res => (
            <ResourceCard
              key={res.id}
              resource={res}
              catConfig={activeCatConfig!}
            />
          ))
        )}
      </div>
    )
  }

      </div >
    </div >
  );
}

// ─── Resource Card ────────────────────────────────────────────
function ResourceCard({
  resource: res,
  catConfig,
}: {
  resource: Resource;
  catConfig: (typeof CATEGORIES)[number];
}) {
  const Icon = catConfig.Icon;
  const isHelpline = catConfig.value === "helplines";

  return (
    <div className="bg-white border border-slate-100 rounded-[2rem] p-6 flex flex-col gap-4 shadow-sm hover:shadow-md transition-all group cursor-pointer">

      {/* Top row */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className={`w-14 h-14 rounded-2xl ${catConfig.bg} flex items-center justify-center border ${catConfig.border} group-hover:scale-105 transition-transform shrink-0`}>
            <Icon className={`w-7 h-7 ${catConfig.color}`} strokeWidth={2.5} />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-slate-800 font-bold text-xl leading-tight truncate">{res.title}</span>
            <span className="text-slate-500 text-[15px] font-semibold capitalize">
              {res.sub_category?.replace(/_/g, " ") ?? catConfig.label}
            </span>
          </div>
        </div>

        {/* Badges */}
        <div className="flex flex-col items-end gap-2 shrink-0">
          {res.city && (
            <span className="text-slate-600 font-bold bg-slate-50 px-4 py-1.5 rounded-full text-sm border border-slate-100 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" strokeWidth={2.5} />
              {res.city}
            </span>
          )}
          {!res.city && (
            <span className="text-teal-700 font-bold bg-teal-50 px-4 py-1.5 rounded-full text-sm border border-teal-100">
              Nationwide
            </span>
          )}
          {res.verified && (
            <span className="flex items-center gap-1 text-green-700 font-bold bg-green-50 px-3 py-1 rounded-full text-xs border border-green-100">
              <CheckCircle className="w-3.5 h-3.5" strokeWidth={2.5} /> Verified
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      {res.description && (
        <p className="text-slate-500 text-sm font-medium leading-relaxed pl-[4.5rem]">
          {res.description}
        </p>
      )}

      {/* Source */}
      {res.source && (
        <p className="text-xs text-slate-400 font-semibold pl-[4.5rem]">
          Source: {res.source}
        </p>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2.5 pl-[4.5rem]">
        {res.contact_phone && (
          <a
            href={`tel:${res.contact_phone.replace(/\D/g, "")}`}
            onClick={e => e.stopPropagation()}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-200 text-slate-700 hover:text-teal-700 rounded-2xl text-sm font-bold transition-all"
          >
            <Phone className="w-4 h-4" strokeWidth={2.5} />
            {isHelpline ? res.contact_phone : "Call"}
          </a>
        )}
        {res.contact_whatsapp && (
          <a
            href={`https://wa.me/91${res.contact_whatsapp.replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            className="flex items-center gap-2 px-4 py-2.5 bg-green-50 hover:bg-green-100 border border-green-200 text-green-700 rounded-2xl text-sm font-bold transition-all"
          >
            <MessageCircle className="w-4 h-4" strokeWidth={2.5} /> WhatsApp
          </a>
        )}
        {res.website && (
          <a
            href={res.website}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-200 text-slate-700 hover:text-blue-700 rounded-2xl text-sm font-bold transition-all"
          >
            <Globe className="w-4 h-4" strokeWidth={2.5} /> Website
          </a>
        )}
      </div >

    </div >
  );
}