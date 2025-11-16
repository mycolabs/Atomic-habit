/**
 * Supabase Edge Function: send-reminders
 * 
 * This function runs on a cron schedule to send daily reminders to users
 * 
 * Cron Schedule:
 * - Development: Every 1 minute (* * * * *)
 * - Production: Every day at 9 AM UTC (0 9 * * *)
 * 
 * Setup Instructions:
 * 1. Deploy this function: supabase functions deploy send-reminders
 * 2. Set up cron schedule in Supabase Dashboard → Database → Cron Jobs
 * 3. Configure email provider (Resend, SendGrid, etc.) in environment variables
 * 
 * Environment Variables Required:
 * - RESEND_API_KEY (or your email provider API key)
 * - SUPABASE_URL
 * - SUPABASE_SERVICE_ROLE_KEY
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Initialize Supabase client with service role key
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get current time in UTC
    const now = new Date();
    const currentHour = now.getUTCHours();
    const currentMinute = now.getUTCMinutes();
    const currentTime = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`;

    console.log(`[send-reminders] Running at ${currentTime} UTC`);

    // Fetch all habits with reminders enabled
    const { data: habits, error: habitsError } = await supabase
      .from('habits')
      .select('*, user_id')
      .eq('reminder_enabled', true)
      .not('reminder_time', 'is', null);

    if (habitsError) {
      console.error('[send-reminders] Error fetching habits:', habitsError);
      throw habitsError;
    }

    if (!habits || habits.length === 0) {
      console.log('[send-reminders] No habits with reminders enabled');
      return new Response(
        JSON.stringify({ message: 'No reminders to send', count: 0 }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Group habits by reminder time and user
    const remindersToSend: Array<{
      userId: string;
      userEmail: string;
      habits: Array<{ title: string; reminder_time: string }>;
    }> = [];

    for (const habit of habits) {
      // Parse reminder time (format: HH:MM)
      const reminderTime = habit.reminder_time;
      if (!reminderTime) continue;

      // Check if current time matches reminder time (within 1 minute window)
      const [reminderHour, reminderMinute] = reminderTime.split(':').map(Number);
      const timeMatch = 
        currentHour === reminderHour && 
        Math.abs(currentMinute - reminderMinute) <= 1;

      if (!timeMatch) continue;

      // Get user email
      const { data: userData, error: userError } = await supabase.auth.admin.getUserById(habit.user_id);
      
      if (userError || !userData?.user?.email) {
        console.error(`[send-reminders] Error fetching user ${habit.user_id}:`, userError);
        continue;
      }

      // Find or create reminder entry for this user
      let reminderEntry = remindersToSend.find(r => r.userId === habit.user_id);
      if (!reminderEntry) {
        reminderEntry = {
          userId: habit.user_id,
          userEmail: userData.user.email,
          habits: [],
        };
        remindersToSend.push(reminderEntry);
      }

      reminderEntry.habits.push({
        title: habit.title,
        reminder_time: reminderTime,
      });
    }

    // Send reminders
    let sentCount = 0;
    const emailProvider = Deno.env.get('EMAIL_PROVIDER') || 'resend';
    const resendApiKey = Deno.env.get('RESEND_API_KEY');

    for (const reminder of remindersToSend) {
      try {
        // Prepare email content
        const habitList = reminder.habits.map(h => `- ${h.title}`).join('\n');
        const emailSubject = `Reminder: Complete Your Habits`;
        const emailBody = `
          <h2>Daily Habit Reminder</h2>
          <p>Don't forget to complete these habits today:</p>
          <ul>
            ${reminder.habits.map(h => `<li>${h.title}</li>`).join('')}
          </ul>
          <p><a href="${supabaseUrl.replace('/rest/v1', '')}/dashboard">View Dashboard</a></p>
        `;

        // Send email using Resend (or your preferred provider)
        if (emailProvider === 'resend' && resendApiKey) {
          const resendResponse = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${resendApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: 'Atomic Habits <noreply@yourdomain.com>',
              to: reminder.userEmail,
              subject: emailSubject,
              html: emailBody,
            }),
          });

          if (!resendResponse.ok) {
            const error = await resendResponse.text();
            console.error(`[send-reminders] Failed to send email to ${reminder.userEmail}:`, error);
            continue;
          }

          console.log(`[send-reminders] Sent reminder email to ${reminder.userEmail}`);
          sentCount++;
        } else {
          // Fallback: Log reminder (for development)
          console.log(`[send-reminders] Would send reminder to ${reminder.userEmail}:`, reminder.habits);
          sentCount++;
        }
      } catch (error) {
        console.error(`[send-reminders] Error sending reminder to ${reminder.userEmail}:`, error);
      }
    }

    return new Response(
      JSON.stringify({
        message: 'Reminders processed',
        sent: sentCount,
        total: remindersToSend.length,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('[send-reminders] Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

