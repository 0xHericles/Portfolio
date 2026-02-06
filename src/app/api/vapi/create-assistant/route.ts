import { NextResponse } from 'next/server';

/**
 * API Route to create a Vapi assistant programmatically
 * 
 * This route requires a server-side Vapi API key (private key)
 * Usage: POST /api/vapi/create-assistant
 * 
 * Body (optional):
 * {
 *   "name": "Portfolio Voice Assistant",
 *   "firstMessage": "Hey! What would you like to know about me?",
 *   "systemPrompt": "You are Raphaël Giraud...",
 *   "voiceId": "0bsECKjkAEZsVvekrkDP"
 * }
 */

export async function POST(req: Request) {
  try {
    const privateApiKey = process.env.VAPI_PRIVATE_API_KEY;

    if (!privateApiKey) {
      return NextResponse.json(
        { error: 'VAPI_PRIVATE_API_KEY not configured. This route requires a server-side API key.' },
        { status: 500 }
      );
    }

    const body = await req.json().catch(() => ({}));

    const assistantData = {
      name: body.name || 'Portfolio Voice Assistant',
      firstMessage: body.firstMessage || "Hey! What would you like to know about me?",
      model: {
        provider: 'openai',
        model: 'gpt-4o-mini',
        temperature: 0.7,
        messages: body.systemPrompt ? [
          {
            role: 'system',
            content: body.systemPrompt,
          },
        ] : [],
      },
      voice: {
        provider: '11labs',
        voiceId: body.voiceId || '0bsECKjkAEZsVvekrkDP',
      },
      ...body,
    };

    const response = await fetch('https://api.vapi.ai/assistant', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${privateApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(assistantData),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Vapi API error:', error);
      return NextResponse.json(
        { error: 'Failed to create assistant', details: error },
        { status: response.status }
      );
    }

    const assistant = await response.json();
    return NextResponse.json({
      success: true,
      assistant: {
        id: assistant.id,
        name: assistant.name,
      },
      message: 'Assistant created successfully! Add NEXT_PUBLIC_VAPI_ASSISTANT_ID to your .env.local',
    });
  } catch (error) {
    console.error('Error creating assistant:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

