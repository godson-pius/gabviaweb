import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type SpeechTone = "auto" | "neutral" | "happy" | "sad" | "angry" | "calm" | "emergency";
type VoiceGender = "female" | "male";

const VOICES: Record<string, string> = {
  sarah: "EXAVITQu4vr4xnSDxMaL", // Sarah - natural, warm, conversational female
  george: "JBFqnCBsd6RMkjVDRZzb", // George - articulate, warm conversational male
  lily: "pFZP5JQG7iQjIQuC4Bku", // Lily - expressive female
  daniel: "onwK4e9ZLuTAKqWW03F9", // Daniel - warm authoritative male
};

const PRIMARY_MODEL = "eleven_flash_v2_5";
const FALLBACK_MODEL = "eleven_multilingual_v2";

function inferToneFromText(text: string): Exclude<SpeechTone, "auto"> {
  const lower = text.toLowerCase();
  if (/(help!|emergency|urgent|call an ambulance|watch out|danger|sos|fire!)/i.test(lower)) {
    return "emergency";
  }
  if (/(sorry|condolences|miss you|heartbroken|sad|unfortunately|grief)/i.test(lower)) {
    return "sad";
  }
  if (/(happy|congrats|congratulations|merry christmas|amazing|wonderful|awesome|love you|excited|!{2,})/i.test(lower)) {
    return "happy";
  }
  if (text.includes("!")) {
    return "happy";
  }
  return "neutral";
}

function getToneVoiceSettings(tone: Exclude<SpeechTone, "auto">): {
  stability: number;
  similarity_boost: number;
  style: number;
  speed: number;
  use_speaker_boost: boolean;
} {
  switch (tone) {
    case "emergency":
      return { stability: 0.28, similarity_boost: 0.82, style: 0.55, speed: 1.12, use_speaker_boost: true };
    case "angry":
      return { stability: 0.25, similarity_boost: 0.82, style: 0.5, speed: 1.06, use_speaker_boost: true };
    case "happy":
      return { stability: 0.34, similarity_boost: 0.8, style: 0.48, speed: 1.04, use_speaker_boost: true };
    case "sad":
      return { stability: 0.62, similarity_boost: 0.78, style: 0.35, speed: 0.88, use_speaker_boost: true };
    case "calm":
      return { stability: 0.58, similarity_boost: 0.78, style: 0.25, speed: 0.94, use_speaker_boost: true };
    case "neutral":
    default:
      return { stability: 0.42, similarity_boost: 0.78, style: 0.32, speed: 1.0, use_speaker_boost: true };
  }
}

export async function POST(request: NextRequest) {
  try {
    const apiKey =
      process.env.ELEVENLABS_API_KEY ||
      process.env.ELEVENLABS_API ||
      process.env.EXPO_PUBLIC_ELEVENLABS_API;

    if (!apiKey) {
      return NextResponse.json(
        { ok: false, error: "ELEVENLABS_API_KEY is not configured on the server." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const rawText = typeof body?.text === "string" ? body.text.trim() : "";

    if (!rawText) {
      return NextResponse.json({ ok: false, error: "Missing text to synthesize." }, { status: 400 });
    }

    // Cap text length to prevent accidental huge credit drains
    const text = rawText.slice(0, 1500);

    const requestedVoiceId = typeof body?.voiceId === "string" ? body.voiceId.trim() : "";
    const gender: VoiceGender = body?.gender === "male" ? "male" : "female";
    const voiceId =
      requestedVoiceId || (gender === "male" ? VOICES.george : VOICES.sarah);

    const requestedTone: SpeechTone = body?.tone || "auto";
    const resolvedTone: Exclude<SpeechTone, "auto"> =
      requestedTone === "auto" ? inferToneFromText(text) : requestedTone;

    const voiceSettings = getToneVoiceSettings(resolvedTone);
    if (typeof body?.speed === "number" && body.speed >= 0.7 && body.speed <= 1.2) {
      voiceSettings.speed = body.speed;
    }

    const candidateModels =
      body?.preferQuality === true
        ? [FALLBACK_MODEL, PRIMARY_MODEL]
        : [PRIMARY_MODEL, FALLBACK_MODEL];

    for (const modelId of candidateModels) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 14000);

      try {
        const res = await fetch(
          `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?optimize_streaming_latency=3&output_format=mp3_44100_128`,
          {
            method: "POST",
            headers: {
              "xi-api-key": apiKey,
              "Content-Type": "application/json",
              Accept: "audio/mpeg",
            },
            body: JSON.stringify({
              text,
              model_id: modelId,
              voice_settings: voiceSettings,
            }),
            signal: controller.signal,
          }
        );

        if (!res.ok) {
          const errText = await res.text().catch(() => "");
          console.warn(`[API TTS] ElevenLabs ${modelId} returned ${res.status}:`, errText.slice(0, 200));
          continue;
        }

        const audioBuffer = await res.arrayBuffer();
        if (!audioBuffer || audioBuffer.byteLength < 200) {
          console.warn(`[API TTS] ElevenLabs ${modelId} returned empty audio`);
          continue;
        }

        return new Response(audioBuffer, {
          status: 200,
          headers: {
            "Content-Type": "audio/mpeg",
            "Content-Length": String(audioBuffer.byteLength),
            "Cache-Control": "private, max-age=3600",
            "X-TTS-Provider": "elevenlabs",
            "X-TTS-Model": modelId,
            "X-TTS-Tone": resolvedTone,
          },
        });
      } catch (err) {
        console.warn(`[API TTS] ElevenLabs ${modelId} failed:`, err);
      } finally {
        clearTimeout(timeoutId);
      }
    }

    return NextResponse.json(
      { ok: false, error: "ElevenLabs synthesis failed across available models." },
      { status: 502 }
    );
  } catch (error) {
    console.error("[API TTS] Unexpected error:", error);
    return NextResponse.json({ ok: false, error: "Internal TTS error" }, { status: 500 });
  }
}
