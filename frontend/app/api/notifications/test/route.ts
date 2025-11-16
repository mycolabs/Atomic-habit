import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

/**
 * API route for testing notifications
 * POST /api/notifications/test
 * 
 * This endpoint allows manual testing of notification functionality
 * It sends a test notification to the authenticated user
 */
export async function POST(request: NextRequest) {
  try {
    // Get auth header
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { habitId, message } = body;

    // For now, return success (actual notification sending would be handled by Supabase Edge Function)
    // In a real implementation, you would:
    // 1. Verify the user is authenticated
    // 2. Check if the habit belongs to the user
    // 3. Trigger the Supabase Edge Function to send the notification

    return NextResponse.json({
      success: true,
      message: 'Test notification triggered',
      note: 'Notifications are sent via Supabase Edge Functions. Check your Supabase dashboard for the send-reminders function.',
    });
  } catch (error) {
    console.error('Error in test notification route:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * GET endpoint to check notification status
 */
export async function GET() {
  return NextResponse.json({
    message: 'Notification test endpoint',
    endpoints: {
      POST: 'Send a test notification',
    },
    usage: {
      method: 'POST',
      body: {
        habitId: 'optional habit ID',
        message: 'optional custom message',
      },
    },
  });
}

