import { NextRequest, NextResponse } from 'next/server';
import { oxlo, OXLO_MODEL, SYSTEM_PROMPT } from '@/lib/oxlo';
import { AIResponse } from '@/types';

function extractJSON(raw: string): AIResponse {
  // 1. Try parsing the whole thing directly
  try {
    const parsed = JSON.parse(raw.trim());
    if (parsed.message) return parsed;
  } catch {}

  // 2. Strip markdown code fences and try again
  const stripped = raw
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  try {
    const parsed = JSON.parse(stripped);
    if (parsed.message) return parsed;
  } catch {}

  // 3. Find the first { ... } block in the string (model may have added text around it)
  const firstBrace = raw.indexOf('{');
  const lastBrace = raw.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    const jsonSlice = raw.slice(firstBrace, lastBrace + 1);
    try {
      const parsed = JSON.parse(jsonSlice);
      if (parsed.message) return parsed;
    } catch {}
  }

  // 4. Last resort — treat the whole response as the message, no action
  // Strip any JSON-like artifacts from being shown to the user
  const cleanMessage = raw
    .replace(/\{[\s\S]*\}/g, '')  // remove any JSON blobs
    .replace(/```[\s\S]*?```/g, '') // remove code fences
    .trim();

  return {
    message: cleanMessage || "I'm here to help! Try asking me to swap tokens or stake TON.",
    action: undefined,
  };
}

export async function POST(req: NextRequest) {
  try {
    const { messages, walletAddress } = await req.json();

    const systemWithContext = SYSTEM_PROMPT + (walletAddress
      ? `\n\nUser wallet: ${walletAddress}`
      : '\n\nUser wallet: not connected');

    const completion = await oxlo.chat.completions.create({
      model: OXLO_MODEL,
      messages: [
        { role: 'system', content: systemWithContext },
        ...messages,
      ],
      max_tokens: 500,
      temperature: 0.3, // Lower temperature = more consistent JSON output
    });

    const raw = completion.choices[0]?.message?.content || '{}';
    console.log('[TonCoach AI raw]', raw); // helpful for debugging

    const parsed = extractJSON(raw);

    // Safety: strip any leaked JSON from the message field itself
    if (parsed.message) {
      parsed.message = parsed.message
        .replace(/\{[\s\S]*"action"[\s\S]*\}/g, '') // remove leaked JSON
        .replace(/\{[\s\S]*"message"[\s\S]*\}/g, '')
        .trim();
    }

    return NextResponse.json(parsed);
  } catch (error) {
    console.error('AI API error:', error);
    return NextResponse.json({
      message: "I'm having a moment — please try again!",
      action: null,
    });
  }
}
