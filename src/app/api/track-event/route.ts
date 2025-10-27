import { NextResponse } from 'next/server';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';

export async function POST(request: Request) {
  try {
    if (!isSupabaseConfigured || !supabase) {
        console.error('Supabase not configured on the server');
        return new NextResponse('Server configuration error: Supabase is not configured.', { status: 500 });
    }

    const body = await request.json();
    const { eventName, userId, properties } = body;

    if (!eventName || !userId) {
      return new NextResponse('Missing eventName or userId', { status: 400 });
    }

    const { data, error } = await supabase
      .from('events')
      .insert([
        { 
          user_id: userId,
          event_name: eventName, 
          properties: properties,
        }
      ]);

    if (error) {
      console.error('Supabase error:', error);
      throw new Error(error.message);
    }
    
    console.log('Event tracked successfully:', { eventName, userId, properties });

    return new NextResponse(JSON.stringify({ message: 'Event tracked successfully' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error tracking event:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
