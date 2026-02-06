# Vapi Voice Call Setup Guide

This guide will help you set up voice calling functionality using Vapi and 11labs.

## Prerequisites

1. **Vapi Account**: Sign up at [https://dashboard.vapi.ai/](https://dashboard.vapi.ai/)
2. **11labs Voice ID**: Your voice ID is already configured: `0bsECKjkAEZsVvekrkDP`

## Step 1: Get Your Vapi API Keys

1. Go to [Vapi Dashboard](https://dashboard.vapi.ai/)
2. Navigate to Settings → API Keys
3. Copy your **Public Key** (this is safe to expose in client-side code)

## Step 2: Create an Assistant

You have two options:

### Option A: Create via Dashboard (Recommended for first time)

1. Go to [Vapi Dashboard](https://dashboard.vapi.ai/)
2. Navigate to **Assistants** → **Create Assistant**
3. Configure your assistant:
   - **Name**: "Portfolio Voice Assistant" (or any name you prefer)
   - **First Message**: "Hey! What would you like to know about me?"
   - **Model**: Choose OpenAI (e.g., GPT-4o or GPT-4o-mini)
   - **Voice**: 
     - Provider: **11labs**
     - Voice ID: `0bsECKjkAEZsVvekrkDP`
   - **System Prompt**: You can use a similar prompt to your chat system prompt, or keep it simple for voice conversations
4. Save and copy the **Assistant ID**

### Option B: Create via API (Automated)

If you prefer to create the assistant programmatically, you can use the API route at `/api/vapi/create-assistant` (requires server-side API key).

## Step 3: Set Environment Variables

Create a `.env.local` file in the root directory (if it doesn't exist) and add:

```env
NEXT_PUBLIC_VAPI_PUBLIC_KEY=your_public_key_here
NEXT_PUBLIC_VAPI_ASSISTANT_ID=your_assistant_id_here
```

**Note**: If you want to use the API route to create assistants, also add:
```env
VAPI_PRIVATE_API_KEY=your_private_api_key_here
```

## Step 4: Test the Voice Call

1. Restart your development server: `pnpm dev`
2. Navigate to the chat page (`/chat`)
3. Look for the green phone button on the bottom right
4. Click it to start a voice call
5. Grant microphone permissions when prompted

## Troubleshooting

### Phone button not showing
- Check that both `NEXT_PUBLIC_VAPI_PUBLIC_KEY` and `NEXT_PUBLIC_VAPI_ASSISTANT_ID` are set in your `.env.local`
- Make sure you've restarted the dev server after adding environment variables

### Microphone not working
- Check browser permissions for microphone access
- Make sure you're using HTTPS (required for microphone access in production)
- For local development, `localhost` should work fine

### Call not connecting
- Verify your Public API Key is correct
- Check that the Assistant ID exists and is active in your Vapi dashboard
- Check browser console for error messages

## Customization

You can customize the voice call component by editing `src/components/vapi-voice-call.tsx`:
- Change button colors/styling
- Add call duration display
- Add transcript display
- Customize the voice settings

## Resources

- [Vapi Documentation](https://docs.vapi.ai/)
- [Vapi Dashboard](https://dashboard.vapi.ai/)
- [11labs Documentation](https://elevenlabs.io/docs)

