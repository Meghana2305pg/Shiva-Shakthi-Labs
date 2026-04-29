import { supabase } from "@/lib/supabase";

export type Job = {
  id: string;
  title: string;
  company_name: string;
  description?: string;
  city?: string;
  area?: string;
  salary?: string;
  job_type?: string;
  contact_email?: string;
  contact_whatsapp?: string;
  contact_phone?: string;
  source: "community" | "api";
  is_verified: boolean;
  is_remote: boolean;
  is_inclusive: boolean;
  immediate_joining: boolean;
  posted_by?: string;
  created_at: string;
};

export type JobInsert = Omit<Job, "id" | "created_at" | "is_verified" | "source">;

export async function getCommunityJobs(): Promise<Job[]> {
  const { data, error } = await supabase
    .from("jobs")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) console.error("getCommunityJobs error:", error);
  return (data as Job[]) ?? [];
}

export async function createJob(
  payload: Omit<JobInsert, "posted_by">
): Promise<{ data: Job | null; error: any }> {
  const { data: userData } = await supabase.auth.getSession();
  const { data, error } = await supabase
    .from("jobs")
    .insert([
      {
        ...payload,
        source: "community",
        posted_by: userData?.session?.user?.id ?? null,
      },
    ])
    .select()
    .single();
  if (error) console.error("createJob error:", error);
  return { data: data as Job, error };
}

export async function deleteJob(id: string): Promise<{ error: any }> {
  const { error } = await supabase.from("jobs").delete().eq("id", id);
  if (error) console.error("deleteJob error:", error);
  return { error };
}