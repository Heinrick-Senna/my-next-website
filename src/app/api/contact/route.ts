import { NextResponse } from "next/server";
import { buildDiscordPayload, isDiscordWebhook, parseHireRequest } from "@/lib/contact";

// Limite simples por IP, em memória (vale por instância do servidor).
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 1000) {
    for (const [key, times] of hits) if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
  }
  return false;
}

export async function POST(req: Request) {
  const webhook = process.env.DISCORD_WEBHOOK_URL;
  if (!isDiscordWebhook(webhook)) {
    console.error("[contact] DISCORD_WEBHOOK_URL ausente ou inválida");
    return NextResponse.json({ error: "Envio indisponível no momento." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }

  const parsed = parseHireRequest(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  // bot que preencheu o campo-armadilha: responde sucesso e descarta
  if (parsed.honeypot) return NextResponse.json({ ok: true });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Muitas tentativas. Tente de novo mais tarde." }, { status: 429 });
  }

  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildDiscordPayload(parsed.data)),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      // não loga a URL (contém o token do webhook)
      console.error(`[contact] Discord respondeu ${res.status}`);
      return NextResponse.json({ error: "Não foi possível enviar agora." }, { status: 502 });
    }
  } catch (err) {
    console.error("[contact] falha ao chamar o Discord:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Não foi possível enviar agora." }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
