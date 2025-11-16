/**
 * Helper functions for partner and social features
 */

export interface HabitPartner {
  id: string;
  habit_id: string;
  inviter_id: string;
  partner_id?: string;
  partner_email: string;
  status: "pending" | "accepted" | "declined";
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  habit_id?: string;
  partner_id?: string;
  type: "nudge" | "encourage" | "invite" | "reminder";
  message?: string;
  read: boolean;
  created_at: string;
}

/**
 * Get partners for a habit
 */
export async function getHabitPartners(habitId: string, supabase: any): Promise<HabitPartner[]> {
  const { data, error } = await supabase
    .from("habit_partners")
    .select("*")
    .eq("habit_id", habitId)
    .eq("status", "accepted");

  if (error) {
    console.error("Error fetching partners:", error);
    return [];
  }

  return data || [];
}

/**
 * Get all partners for a user (across all habits)
 */
export async function getUserPartners(userId: string, supabase: any): Promise<HabitPartner[]> {
  try {
    // Query for partners where user is the inviter OR the partner
    // Use separate queries to handle NULL partner_id properly
    const [inviterResult, partnerResult] = await Promise.all([
      // Partners where user is the inviter
      supabase
        .from("habit_partners")
        .select("*")
        .eq("inviter_id", userId)
        .eq("status", "accepted"),
      // Partners where user is the partner (partner_id is not null)
      supabase
        .from("habit_partners")
        .select("*")
        .eq("partner_id", userId)
        .eq("status", "accepted"),
    ]);

    // Check for errors - handle gracefully
    const hasInviterError = inviterResult.error && Object.keys(inviterResult.error).length > 0;
    const hasPartnerError = partnerResult.error && Object.keys(partnerResult.error).length > 0;

    // If both queries failed, check if it's a table/permission issue
    if (hasInviterError && hasPartnerError) {
      const inviterErrorCode = inviterResult.error?.code;
      const partnerErrorCode = partnerResult.error?.code;
      const inviterErrorMessage = inviterResult.error?.message || "";
      const partnerErrorMessage = partnerResult.error?.message || "";

      // Check for common error codes that indicate table doesn't exist or permission denied
      if (
        inviterErrorCode === "PGRST116" ||
        partnerErrorCode === "PGRST116" ||
        inviterErrorMessage.includes("permission denied") ||
        inviterErrorMessage.includes("does not exist") ||
        partnerErrorMessage.includes("permission denied") ||
        partnerErrorMessage.includes("does not exist") ||
        inviterErrorMessage.includes("relation") ||
        partnerErrorMessage.includes("relation")
      ) {
        // Table doesn't exist or RLS blocking - fail silently
        return [];
      }

      // Other errors - log only if there's meaningful error info
      if (inviterErrorCode || inviterErrorMessage || partnerErrorCode || partnerErrorMessage) {
        console.warn("Could not fetch partners - table may not exist:", {
          inviterError: inviterResult.error,
          partnerError: partnerResult.error,
        });
      }
      return [];
    }

    // If one query failed but the other succeeded, use the successful one
    const inviterData = hasInviterError ? [] : (inviterResult.data || []);
    const partnerData = hasPartnerError ? [] : (partnerResult.data || []);

    // Combine results and remove duplicates
    const allPartners = [...inviterData, ...partnerData];

    // Remove duplicates by id
    const uniquePartners = Array.from(
      new Map(allPartners.map((p) => [p.id, p])).values()
    );

    return uniquePartners;
  } catch (err: any) {
    // Catch any exceptions (e.g., table doesn't exist)
    // Fail silently - this is expected if migration hasn't been run
    if (err?.message?.includes("relation") || err?.message?.includes("does not exist")) {
      return [];
    }
    // Only log unexpected errors
    if (err && Object.keys(err).length > 0) {
      console.warn("Exception in getUserPartners:", err);
    }
    return [];
  }
}

/**
 * Invite a partner to a habit
 */
export async function invitePartner(
  habitId: string,
  partnerEmail: string,
  supabase: any
): Promise<{ success: boolean; error?: string }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const { error } = await supabase.from("habit_partners").insert({
    habit_id: habitId,
    inviter_id: user.id,
    partner_email: partnerEmail,
    status: "pending",
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

/**
 * Accept partner invite
 */
export async function acceptPartnerInvite(
  partnerId: string,
  supabase: any
): Promise<{ success: boolean; error?: string }> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const { error } = await supabase
    .from("habit_partners")
    .update({
      partner_id: user.id,
      status: "accepted",
      updated_at: new Date().toISOString(),
    })
    .eq("id", partnerId)
    .eq("partner_email", user.email);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

/**
 * Send a nudge/encouragement to a partner
 */
export async function sendNudge(
  habitId: string,
  partnerId: string,
  type: "nudge" | "encourage",
  message: string | undefined,
  supabaseClient: any
): Promise<{ success: boolean; error?: string }> {
  const { data: { user } } = await supabaseClient.auth.getUser();
  if (!user) {
    return { success: false, error: "Not authenticated" };
  }

  const defaultMessages = {
    nudge: "Don't forget to complete your habit today! 💪",
    encourage: "You're doing great! Keep it up! 🌟",
  };

  const { error } = await supabaseClient.from("notifications").insert({
    user_id: partnerId,
    habit_id: habitId,
    partner_id: user.id,
    type,
    message: message || defaultMessages[type],
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

/**
 * Get notifications for current user
 */
export async function getNotifications(supabase: any): Promise<Notification[]> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return [];
  }

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("Error fetching notifications:", error);
    return [];
  }

  return data || [];
}

/**
 * Mark notification as read
 */
export async function markNotificationRead(
  notificationId: string,
  supabase: any
): Promise<{ success: boolean; error?: string }> {
  const { error } = await supabase
    .from("notifications")
    .update({ read: true })
    .eq("id", notificationId);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}

