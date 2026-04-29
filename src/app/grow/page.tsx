"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Briefcase,
  HandHeart,
  Plus,
  MapPin,
  Phone,
  MessageCircle,
  Mail,
  Sparkles,
  Loader2,
  Trash2,
  Clock,
  Wifi,
  Zap,
  ShieldCheck,
  Check,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { getCommunityJobs, createJob, deleteJob, type Job } from "@/services/jobs";

const MENTORS = [
  {
    id: 1,
    name: "Sanya Arora",
    role: "Tech Lead @ Flipkart",
    identity: "Trans woman",
    tags: ["Career", "Tech"],
    city: "Bangalore",
    phone: "+919876540101",
    email: "sanya@example.com",
  },
  {
    id: 2,
    name: "Kiran Patel",
    role: "Gender Rights Lawyer",
    identity: "Non-binary",
    tags: ["Legal", "Rights"],
    city: "Mumbai",
    phone: "+919876540102",
    email: "kiran@example.com",
  },
  {
    id: 3,
    name: "Dr. Ananya R.",
    role: "Affirming Therapist",
    identity: "Trans woman",
    tags: ["Mental Health"],
    city: "Delhi",
    phone: null,
    email: "ananya@example.com",
  },
  {
    id: 4,
    name: "Rohan Mehta",
    role: "HR Lead @ Infosys",
    identity: "Trans man",
    tags: ["HR", "Hiring"],
    city: "Pune",
    phone: "+919876540104",
    email: null,
  },
];

const JOB_TYPES = ["Full Time", "Part Time", "Contract", "Freelance", "Internship"];

const EMPTY_FORM = {
  title: "",
  company_name: "",
  city: "",
  area: "",
  job_type: "Full Time",
  salary: "",
  description: "",
  contact_phone: "",
  contact_whatsapp: "",
  contact_email: "",
  is_inclusive: true,
  immediate_joining: false,
  is_remote: false,
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function GrowPage() {
  const [activeTab, setActiveTab] = useState<"jobs" | "mentors">("jobs");
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Jobs
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [availableCities, setAvailableCities] = useState<string[]>([]);

  // Filters
  const [filterCity, setFilterCity] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterRemote, setFilterRemote] = useState(false);
  const [filterImmediate, setFilterImmediate] = useState(false);

  // Job modal
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [posting, setPosting] = useState(false);
  const [formError, setFormError] = useState("");

  // Mentor connect state — tracks per mentor: idle | loading | sent | error
  const [mentorStatus, setMentorStatus] = useState<Record<number, "idle" | "loading" | "sent" | "error">>({});

  const setField = (k: string, v: any) => setForm((p) => ({ ...p, [k]: v }));

  // ── Auth ──────────────────────────────────────────────────────
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setCurrentUser(data?.user || null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      const newUser = session?.user || null;
      setCurrentUser((prev: any) => (prev?.id === newUser?.id ? prev : newUser));
    });
    return () => subscription.unsubscribe();
  }, []);

  // ── Jobs: fetch + realtime ────────────────────────────────────
  const loadJobs = useCallback(async () => {
    setLoadingJobs(true);
    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setJobs(data as Job[]);
      const uniqueCities = Array.from(
        new Set(data.map((j: any) => j.city).filter(Boolean))
      ).sort() as string[];
      setAvailableCities(uniqueCities);
    }
    setLoadingJobs(false);
  }, []);

  useEffect(() => {
    loadJobs();
    const channel = supabase
      .channel("jobs_realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "jobs" }, () => loadJobs())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [loadJobs]);

  // ── Mentor connect ────────────────────────────────────────────
  async function handleConnect(mentorId: number) {
    if (!currentUser) {
      alert("Please sign in to connect with a mentor.");
      return;
    }

    setMentorStatus((prev) => ({ ...prev, [mentorId]: "loading" }));

    const { error } = await supabase.from("mentor_requests").insert({
      mentor_id: mentorId,
      user_id: currentUser.id,
    });

    if (error) {
      // Duplicate request — treat gracefully
      if (error.code === "23505") {
        setMentorStatus((prev) => ({ ...prev, [mentorId]: "sent" }));
      } else {
        console.error("Mentor connect error:", error);
        setMentorStatus((prev) => ({ ...prev, [mentorId]: "error" }));
      }
    } else {
      setMentorStatus((prev) => ({ ...prev, [mentorId]: "sent" }));
    }
  }

  // ── Post job ──────────────────────────────────────────────────
  async function handlePostJob() {
    setFormError("");
    if (!form.title.trim()) { setFormError("Job title is required."); return; }
    if (!form.company_name.trim()) { setFormError("Business name is required."); return; }
    if (!form.city.trim()) { setFormError("City is required."); return; }
    if (!form.description.trim()) { setFormError("Description is required."); return; }

    setPosting(true);
    const { error } = await createJob(form);
    setPosting(false);

    if (error) { setFormError(error.message ?? "Failed to post job."); return; }
    setShowModal(false);
    setForm(EMPTY_FORM);
  }

  // ── Delete job ────────────────────────────────────────────────
  async function handleDelete(id: string) {
    if (!confirm("Delete this job post?")) return;
    const { error } = await deleteJob(id);
    if (error) console.error("delete error:", error);
  }

  // ── Filter ────────────────────────────────────────────────────
  const filtered = jobs.filter((j) => {
    if (filterCity && !(j.city ?? "").toLowerCase().includes(filterCity.toLowerCase())) return false;
    if (filterType && j.job_type !== filterType) return false;
    if (filterRemote && !j.is_remote) return false;
    if (filterImmediate && !j.immediate_joining) return false;
    return true;
  });

  const inputCls =
    "w-full bg-slate-50 border border-slate-200 text-slate-800 placeholder-slate-400 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 transition-all";

  return (
    <div className="w-full relative min-h-screen pb-32">
      <div className="absolute inset-0 bg-[#F4F7F9] -z-10 fixed" />

      <div className="w-full max-w-4xl mx-auto flex flex-col gap-8 px-6 md:px-12 pt-8 md:pt-16">

        {/* Header */}
        <div className="space-y-4 max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight">Grow 💼</h1>
          <p className="text-lg text-slate-600 font-medium">
            Find inclusive careers and mentorship carefully curated for you.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex bg-white/60 p-2 rounded-2xl border border-white/40 shadow-sm overflow-x-auto gap-2">
          <button
            onClick={() => setActiveTab("jobs")}
            className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold transition-all ${activeTab === "jobs" ? "bg-teal-700 text-white shadow-md" : "text-slate-600 hover:bg-white/60"
              }`}
          >
            <Briefcase className="w-5 h-5" /> Jobs
          </button>
          <button
            onClick={() => setActiveTab("mentors")}
            className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold transition-all ${activeTab === "mentors" ? "bg-teal-700 text-white shadow-md" : "text-slate-600 hover:bg-white/60"
              }`}
          >
            <HandHeart className="w-5 h-5" /> Mentors
          </button>
        </div>

        {/* ── JOBS TAB ─────────────────────────────────────────── */}
        {activeTab === "jobs" && (
          <>
            {/* Banner */}
            <div className="w-full bg-[#E5F5EF] border border-[#B3E1D4] rounded-[2rem] p-6 shadow-sm flex items-center justify-between overflow-hidden relative">
              <Sparkles className="absolute right-4 top-1/2 -translate-y-1/2 w-32 h-32 text-[#B3E1D4] opacity-30 pointer-events-none" />
              <div className="relative z-10">
                <h3 className="text-teal-900 font-black text-xl">AI Resume Builder</h3>
                <p className="text-teal-800 text-sm mt-2 font-medium max-w-sm">
                  Create a safe, skill-focused resume in 2 minutes without revealing sensitive history.
                </p>
                <button className="mt-4 px-6 py-2.5 bg-teal-700 text-white font-bold rounded-xl shadow-sm hover:bg-teal-600 transition-colors">
                  Start Now
                </button>
              </div>
            </div>

            {/* Section header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Local Jobs</h2>
                <p className="text-slate-500 text-sm font-medium mt-0.5">Jobs posted by community members near you</p>
              </div>
              {currentUser ? (
                <button
                  onClick={() => setShowModal(true)}
                  className="flex items-center gap-2 px-5 py-3 bg-teal-700 hover:bg-teal-600 text-white rounded-2xl font-bold text-sm shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" /> Post Local Job
                </button>
              ) : (
                <div className="text-right">
                  <span className="text-xs text-slate-400 font-medium block">Want to post a job?</span>
                  <span className="text-xs text-teal-600 font-bold">Sign in required</span>
                </div>
              )}
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              <select
                value={filterCity}
                onChange={(e) => setFilterCity(e.target.value)}
                className="bg-white border border-slate-200 text-slate-600 rounded-2xl px-4 py-2 text-sm font-bold"
              >
                <option value="">All Cities</option>
                {availableCities.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>

              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="bg-white border border-slate-200 text-slate-600 rounded-2xl px-4 py-2 text-sm font-bold"
              >
                <option value="">All Types</option>
                {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>

              <button
                onClick={() => setFilterRemote(!filterRemote)}
                className={`px-4 py-2 rounded-2xl font-bold text-sm border transition-all ${filterRemote ? "bg-teal-700 text-white border-teal-700" : "bg-white text-slate-600 border-slate-200"
                  }`}
              >
                Remote
              </button>

              <button
                onClick={() => setFilterImmediate(!filterImmediate)}
                className={`px-4 py-2 rounded-2xl font-bold text-sm border transition-all ${filterImmediate ? "bg-teal-700 text-white border-teal-700" : "bg-white text-slate-600 border-slate-200"
                  }`}
              >
                Immediate
              </button>
            </div>

            {/* Jobs list */}
            {loadingJobs ? (
              <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="font-medium text-sm">Loading local jobs...</span>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-14 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                <p className="text-slate-400 font-medium">No jobs found.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filtered.map((job) => (
                  <JobCard
                    key={job.id}
                    job={job}
                    isOwner={currentUser?.id === job.posted_by}
                    onDelete={() => handleDelete(job.id)}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* ── MENTORS TAB ──────────────────────────────────────── */}
        {activeTab === "mentors" && (
          <div className="flex flex-col gap-5 text-slate-800">
            <div>
              <h2 className="text-2xl font-black tracking-tight">Mentor Matching</h2>
              <p className="text-slate-500 font-medium mt-1">Connect with experienced mentors in your community</p>
            </div>

            {MENTORS.map((m) => {
              const status = mentorStatus[m.id] ?? "idle";
              return (
                <div
                  key={m.id}
                  className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-100 to-purple-100 flex items-center justify-center shrink-0">
                        <span className="text-lg font-black text-teal-700">
                          {m.name.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-bold text-lg leading-tight">{m.name}</p>
                        <p className="text-sm text-slate-500 font-medium">{m.role}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleConnect(m.id)}
                      disabled={status === "loading" || status === "sent"}
                      className={`shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${status === "sent"
                        ? "bg-green-50 text-green-700 border border-green-200 cursor-default"
                        : status === "loading"
                          ? "bg-slate-100 text-slate-400 cursor-wait"
                          : status === "error"
                            ? "bg-red-50 text-red-600 border border-red-200 hover:bg-red-100"
                            : "bg-teal-700 hover:bg-teal-600 text-white shadow-sm"
                        }`}
                    >
                      {status === "loading" && <Loader2 className="w-4 h-4 animate-spin" />}
                      {status === "sent" && <Check className="w-4 h-4" />}
                      {status === "idle" && <HandHeart className="w-4 h-4" />}
                      {status === "sent" ? "Request sent" : status === "loading" ? "Sending..." : status === "error" ? "Try again" : "Connect"}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-4 text-xs font-medium text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {m.city}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span className="text-purple-600 font-semibold">{m.identity}</span>
                    {m.tags.map((tag) => (
                      <span key={tag} className="px-2.5 py-0.5 bg-slate-100 text-slate-600 rounded-full font-bold">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {(m.phone || m.email) && (
                    <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-100">
                      {m.phone && (
                        <a
                          href={`https://wa.me/${m.phone.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-4 py-2 bg-green-50 hover:bg-green-100 text-green-700 rounded-xl text-sm font-bold transition-colors"
                        >
                          <MessageCircle className="w-4 h-4" /> WhatsApp
                        </a>
                      )}
                      {m.email && (
                        <a
                          href={`mailto:${m.email}`}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-sm font-bold transition-colors"
                        >
                          <Mail className="w-4 h-4" /> Email
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Post Job Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[200] bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-black text-slate-800">Post a Local Job</h3>

            <input className={inputCls} placeholder="Job Title *" value={form.title} onChange={(e) => setField("title", e.target.value)} />
            <input className={inputCls} placeholder="Business / Company Name *" value={form.company_name} onChange={(e) => setField("company_name", e.target.value)} />

            <div className="grid grid-cols-2 gap-3">
              <input className={inputCls} placeholder="City *" value={form.city} onChange={(e) => setField("city", e.target.value)} />
              <input className={inputCls} placeholder="Area / Locality" value={form.area} onChange={(e) => setField("area", e.target.value)} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <select className={inputCls} value={form.job_type} onChange={(e) => setField("job_type", e.target.value)}>
                {JOB_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
              <input className={inputCls} placeholder="Salary (e.g. ₹15k/mo)" value={form.salary} onChange={(e) => setField("salary", e.target.value)} />
            </div>

            <textarea
              className={`${inputCls} min-h-[100px] resize-none`}
              placeholder="Job Description *"
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
            />

            <div className="grid grid-cols-2 gap-3">
              <input className={inputCls} placeholder="Phone" value={form.contact_phone} onChange={(e) => setField("contact_phone", e.target.value)} />
              <input className={inputCls} placeholder="WhatsApp" value={form.contact_whatsapp} onChange={(e) => setField("contact_whatsapp", e.target.value)} />
            </div>
            <input className={inputCls} placeholder="Email" value={form.contact_email} onChange={(e) => setField("contact_email", e.target.value)} />

            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={form.is_inclusive} onChange={(e) => setField("is_inclusive", e.target.checked)} className="w-4 h-4 accent-teal-600" />
                Inclusive Employer
              </label>
              <label className="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={form.is_remote} onChange={(e) => setField("is_remote", e.target.checked)} className="w-4 h-4 accent-teal-600" />
                Remote
              </label>
              <label className="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer">
                <input type="checkbox" checked={form.immediate_joining} onChange={(e) => setField("immediate_joining", e.target.checked)} className="w-4 h-4 accent-teal-600" />
                Immediate Joining
              </label>
            </div>

            {formError && <p className="text-red-500 text-sm font-bold">{formError}</p>}

            <div className="flex gap-3 mt-2">
              <button
                onClick={() => { setShowModal(false); setFormError(""); setForm(EMPTY_FORM); }}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handlePostJob}
                disabled={posting}
                className="flex-1 py-3 bg-teal-700 hover:bg-teal-600 text-white rounded-xl font-bold transition-colors disabled:opacity-50"
              >
                {posting ? "Posting..." : "Post Job"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


// ── JobCard ───────────────────────────────────────────────────
function JobCard({ job, isOwner, onDelete }: { job: Job; isOwner: boolean; onDelete: () => void }) {
  return (
    <div className="bg-white border border-slate-100 rounded-[2rem] p-6 flex flex-col gap-4 shadow-sm hover:shadow-md transition-all">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-bold text-slate-800 text-xl">{job.title}</p>
            {job.is_inclusive && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-teal-50 text-teal-700 text-xs font-bold rounded-full">
                <ShieldCheck className="w-3 h-3" /> Inclusive
              </span>
            )}
            {job.immediate_joining && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-orange-50 text-orange-700 text-xs font-bold rounded-full">
                <Zap className="w-3 h-3" /> Immediate
              </span>
            )}
            {job.is_remote && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 text-xs font-bold rounded-full">
                <Wifi className="w-3 h-3" /> Remote
              </span>
            )}
          </div>
          <p className="text-slate-500 font-medium mt-0.5">{job.company_name}</p>
        </div>
        {isOwner && (
          <button onClick={onDelete} className="text-slate-300 hover:text-red-500 transition-colors shrink-0">
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-3 text-sm text-slate-500 font-medium">
        {job.city && (
          <span className="flex items-center gap-1">
            <MapPin className="w-4 h-4" />
            {job.city}{job.area ? `, ${job.area}` : ""}
          </span>
        )}
        {job.job_type && (
          <span className="px-2.5 py-0.5 bg-slate-100 text-slate-600 rounded-full text-xs font-bold">
            {job.job_type}
          </span>
        )}
        {job.salary && (
          <span className="px-2.5 py-0.5 bg-green-50 text-green-700 rounded-full text-xs font-bold">
            {job.salary}
          </span>
        )}
        {job.created_at && (
          <span className="flex items-center gap-1 text-xs text-slate-400 ml-auto">
            <Clock className="w-3 h-3" /> {timeAgo(job.created_at)}
          </span>
        )}
      </div>

      {job.description && (
        <p className="text-sm text-slate-600 leading-relaxed">{job.description}</p>
      )}

      {(job.contact_phone || job.contact_whatsapp || job.contact_email) && (
        <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
          {job.contact_phone && (
            <a href={`tel:${job.contact_phone}`} className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors">
              <Phone className="w-4 h-4" /> Call
            </a>
          )}
          {job.contact_whatsapp && (
            <a href={`https://wa.me/${job.contact_whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-green-50 hover:bg-green-100 text-green-700 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors">
              <MessageCircle className="w-4 h-4" /> WhatsApp
            </a>
          )}
          {job.contact_email && (
            <a href={`mailto:${job.contact_email}`} className="px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors">
              <Mail className="w-4 h-4" /> Email
            </a>
          )}
        </div>
      )}
    </div>
  );
}