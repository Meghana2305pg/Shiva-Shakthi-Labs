import { supabase } from "@/lib/supabase";

export async function createPost(content: string, isAnonymous: boolean) {
  const { data: userData } = await supabase.auth.getSession();

  return await supabase
    .from("posts")
    .insert([
      {
        content,
        is_anonymous: isAnonymous,
        user_id: isAnonymous ? null : userData.session?.user?.id,
      },
    ])
    .select()
    .single();
}

export async function getPosts() {
  return await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });
}
