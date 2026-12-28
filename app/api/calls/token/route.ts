import { createHmac } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input).toString("base64url");
}

function createLiveKitToken(params: {
  apiKey: string;
  apiSecret: string;
  roomName: string;
  identity: string;
  name?: string;
  ttlSeconds?: number;
}): string {
  const now = Math.floor(Date.now() / 1000);
  const ttl = params.ttlSeconds ?? 2 * 60 * 60; // 2 hours

  const header = {
    alg: "HS256",
    typ: "JWT",
  };

  const payload = {
    iss: params.apiKey,
    sub: params.identity,
    name: params.name || params.identity,
    nbf: now - 10,
    exp: now + ttl,
    video: {
      roomJoin: true,
      room: params.roomName,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    },
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  const signature = createHmac("sha256", params.apiSecret)
    .update(signingInput)
    .digest("base64url");

  return `${signingInput}.${signature}`;
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.LIVEKIT_API_KEY?.trim();
    const apiSecret = process.env.LIVEKIT_API_SECRET?.trim();
    const livekitUrl = process.env.LIVEKIT_URL?.trim();

    if (!apiKey || !apiSecret || !livekitUrl) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "LiveKit is not configured on the server. Add LIVEKIT_URL, LIVEKIT_API_KEY, and LIVEKIT_API_SECRET to environment variables.",
        },
        { status: 500 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as {
      roomName?: string;
      identity?: string;
      name?: string;
    };

    const roomName = typeof body.roomName === "string" ? body.roomName.trim() : "";
    const identity = typeof body.identity === "string" ? body.identity.trim() : "";
    const name = typeof body.name === "string" ? body.name.trim() : undefined;

    if (!roomName || !identity) {
      return NextResponse.json(
        { ok: false, error: "roomName and identity are required." },
        { status: 400 }
      );
    }

    // Restrict room names to safe characters
    const safeRoom = roomName.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 96);
    const safeIdentity = identity.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 96);

    if (!safeRoom || !safeIdentity) {
      return NextResponse.json(
        { ok: false, error: "Invalid roomName or identity." },
        { status: 400 }
      );
    }

    const token = createLiveKitToken({
      apiKey,
      apiSecret,
      roomName: safeRoom,
      identity: safeIdentity,
      name: name || safeIdentity,
    });

    return NextResponse.json({
      ok: true,
      token,
      url: livekitUrl,
      roomName: safeRoom,
    });
  } catch (error) {
    console.error("[API Calls Token] Failed:", error);
    return NextResponse.json(
      { ok: false, error: "Failed to generate LiveKit call token." },
      { status: 500 }
    );
  }
}
