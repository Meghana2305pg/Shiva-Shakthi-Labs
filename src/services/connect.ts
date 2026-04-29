import { supabase } from "@/lib/supabase";

// ========================
// COMMUNITIES
// ========================
export async function getCommunities() {
  const { data } = await supabase
    .from("communities")
    .select("*")
    .order("created_at", { ascending: false });
  return data || [];
}

export async function getCommunitiesWithMembership(userId: string) {
  // Get communities with user's membership status
  const { data: communities } = await supabase
    .from("communities")
    .select("*")
    .order("created_at", { ascending: false });

  const { data: memberships } = await supabase
    .from("community_members")
    .select("community_id")
    .eq("user_id", userId);

  const memberCommunityIds = new Set(memberships?.map(m => m.community_id) || []);

  return (communities || []).map(comm => ({
    ...comm,
    is_member: memberCommunityIds.has(comm.id)
  }));
}

export async function createCommunity(name: string, description: string, city?: string, category?: string) {
  const { data: userData } = await supabase.auth.getSession();
  if (!userData.session?.user) return { error: { message: "Must be logged in to create." } };

  const { data, error } = await supabase
    .from("communities")
    .insert([{
      name,
      description,
      city: city || 'Online',
      category: category || 'Social',
      created_by: userData.session.user.id
    }])
    .select()
    .single();
  return { data, error };
}

export async function joinCommunity(communityId: string) {
  const { data: userData } = await supabase.auth.getSession();
  if (!userData.session?.user) return { error: { message: "Must be logged in to join." } };

  // Check if already a member
  const { data: existing } = await supabase
    .from("community_members")
    .select("id")
    .eq("community_id", communityId)
    .eq("user_id", userData.session.user.id)
    .single();

  if (existing) {
    return { error: { message: "Already a member of this community." } };
  }

  return await supabase
    .from("community_members")
    .insert([{ user_id: userData.session.user.id, community_id: communityId }]);
}

export async function leaveCommunity(communityId: string) {
  const { data: userData } = await supabase.auth.getSession();
  if (!userData.session?.user) return { error: { message: "Must be logged in to leave." } };

  return await supabase
    .from("community_members")
    .delete()
    .eq("community_id", communityId)
    .eq("user_id", userData.session.user.id);
}

export async function checkMembership(communityId: string) {
  const { data: userData } = await supabase.auth.getSession();
  if (!userData.session?.user) return false;

  const { data } = await supabase
    .from("community_members")
    .select("id")
    .eq("community_id", communityId)
    .eq("user_id", userData.session.user.id)
    .single();

  return !!data;
}


// ========================
// POSTS (Anonymous / Feed)
// ========================
export async function getConnectPosts() {
  const { data } = await supabase
    .from("posts")
    .select("*")
    .order("created_at", { ascending: false });
  return data || [];
}

export async function createConnectPost(content: string, isAnonymous: boolean, communityId: string | null = null) {
  const { data: userData } = await supabase.auth.getSession();

  const { data, error } = await supabase.from("posts").insert([{
    content,
    is_anonymous: isAnonymous,
    user_id: isAnonymous ? null : userData?.session?.user?.id,
    community_id: communityId
  }]).select().single();

  return { data, error };
}

export async function likePost(postId: string, currentLikes: number) {
  return await supabase
    .from("posts")
    .update({ likes_count: (currentLikes || 0) + 1 })
    .eq("id", postId);
}


// ========================
// NOTIFICATIONS
// ========================
export async function getNotifications() {
  const { data: userData } = await supabase.auth.getSession();
  if (!userData.session?.user) return [];

  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userData.session.user.id)
    .order("created_at", { ascending: false });
  return data || [];
}

export async function sendReplyNotification(targetUserId: string | null) {
  if (!targetUserId) return; // Cannot notify anonymous user

  return await supabase.from("notifications").insert([{
    user_id: targetUserId,
    type: "reply",
    message: "Someone replied to your post."
  }]);
}
