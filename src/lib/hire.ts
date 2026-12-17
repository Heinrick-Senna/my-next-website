import type { IHireRequest } from "@/components/HireForm";

/** Envia o pedido de contato para a rota /api/contact (que repassa ao Discord). */
export async function sendHireRequest(data: IHireRequest): Promise<void> {
  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error(`Falha ao enviar (${res.status})`);
}
