// Lógica do contato via Discord (lado servidor). Sem imports do Next/React para
// poder ser testada isoladamente.

export interface HireRequestInput {
  description: string;
  email: string;
  phone: string;
}

export type ParsedHireRequest =
  | { ok: true; honeypot: boolean; data: HireRequestInput }
  | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_DESCRIPTION = 1500; // content do Discord aceita 2000 no total
const MAX_EMAIL = 254;
const MAX_PHONE = 20;

// Webhook do Discord: https://discord.com/api/webhooks/<id>/<token>
const WEBHOOK_RE = /^https:\/\/(?:(?:canary|ptb)\.)?(?:discord|discordapp)\.com\/api\/webhooks\/\d+\/[\w-]+$/;

export function isDiscordWebhook(url: string | undefined): url is string {
  return !!url && WEBHOOK_RE.test(url);
}

const asString = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Valida o corpo recebido (mesmas regras do formulário) e limita os tamanhos. */
export function parseHireRequest(body: unknown): ParsedHireRequest {
  if (!body || typeof body !== "object") return { ok: false, error: "Requisição inválida." };
  const raw = body as Record<string, unknown>;

  // campo-armadilha ("website"): humanos não veem nem preenchem
  const honeypot = asString(raw.website) !== "";

  const description = asString(raw.description);
  const email = asString(raw.email);
  const phone = asString(raw.phone);

  if (!description) return { ok: false, error: "Descreva o que você precisa." };
  if (!email && !phone) return { ok: false, error: "Informe um e-mail ou telefone." };
  if (email && (email.length > MAX_EMAIL || !EMAIL_RE.test(email))) return { ok: false, error: "E-mail inválido." };
  if (phone && (phone.length > MAX_PHONE || phone.replace(/\D/g, "").length < 10)) return { ok: false, error: "Telefone inválido." };
  if (description.length > MAX_DESCRIPTION) return { ok: false, error: "Descrição muito longa." };

  return { ok: true, honeypot, data: { description, email, phone } };
}

/** Ex.: "Fri Dec 26 2025 18:33:37 GMT-0300 (Horário Padrão de Brasília)" (sempre no fuso de Brasília). */
function formatBrasilia(d: Date) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Sao_Paulo",
      weekday: "short",
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  );
  return `${p.weekday} ${p.month} ${p.day} ${p.year} ${p.hour}:${p.minute}:${p.second} GMT-0300 (Horário Padrão de Brasília)`;
}

/** Payload do webhook no mesmo padrão das outras notificações; allowed_mentions vazio: nada pinga ninguém. */
export function buildDiscordPayload({ description, email, phone }: HireRequestInput) {
  const now = new Date();
  const id = `${phone.replace(/\D/g, "") || "site"}_${now.getTime()}`;
  return {
    allowed_mentions: { parse: [] as string[] },
    content: [
      "🆕 Novo registro MARCELOSENNA criado:",
      `🔹 ID: ${id}`,
      `🔹 Email: ${email || "—"}`,
      `🔹 Telefone: ${phone || "—"}`,
      `🔹 Conteúdo: ${description}`,
      `📅 Criado em: ${formatBrasilia(now)}`,
    ].join("\n"),
  };
}
