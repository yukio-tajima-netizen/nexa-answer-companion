import { z } from "zod";

export const MAX_USER_MESSAGE_CHARS = 1000;
export const MAX_HISTORY_MESSAGES = 10;
// Assistant turns are echoed back by the client; cap them so the body cannot grow without bound.
export const MAX_ASSISTANT_MESSAGE_CHARS = 3000;
// Cap on the sum of the characters of every message in one request (cost control).
export const MAX_TOTAL_CHARS = 12000;
export const CONVERSATION_TOO_LONG_MESSAGE =
  "Requisição inválida: conversa longa demais. Clique em Nova conversa.";

export type ChatRole = "user" | "assistant";
export type ChatMessage = { role: ChatRole; content: string };

const messageSchema = z
  .object({
    role: z.enum(["user", "assistant"]),
    content: z.string(),
  })
  .strict();

const bodySchema = z.object({ messages: z.array(messageSchema) }).strict();

export type ChatValidationResult =
  | { ok: true; messages: ChatMessage[] }
  | { ok: false; error: string };

/** Validates the body of POST /api/chat. Anything outside the rules is rejected (HTTP 400). */
export function validateChatRequest(body: unknown): ChatValidationResult {
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Requisição inválida: envie apenas a lista de mensagens (role e content).",
    };
  }
  const { messages } = parsed.data;
  if (messages.length === 0) {
    return { ok: false, error: "Envie pelo menos uma mensagem." };
  }
  if (messages.length > MAX_HISTORY_MESSAGES) {
    return {
      ok: false,
      error: `Envie no máximo as últimas ${MAX_HISTORY_MESSAGES} mensagens da conversa.`,
    };
  }
  for (const message of messages) {
    if (message.content.trim().length === 0) {
      return { ok: false, error: "As mensagens não podem estar vazias." };
    }
    const limit =
      message.role === "user" ? MAX_USER_MESSAGE_CHARS : MAX_ASSISTANT_MESSAGE_CHARS;
    if (message.content.length > limit) {
      return {
        ok: false,
        error:
          message.role === "user"
            ? `Cada mensagem pode ter no máximo ${MAX_USER_MESSAGE_CHARS} caracteres.`
            : "Requisição inválida: resposta anterior longa demais.",
      };
    }
  }
  const totalChars = messages.reduce((sum, message) => sum + message.content.length, 0);
  if (totalChars > MAX_TOTAL_CHARS) {
    return { ok: false, error: CONVERSATION_TOO_LONG_MESSAGE };
  }
  const last = messages[messages.length - 1];
  if (!last || last.role !== "user") {
    return { ok: false, error: "A última mensagem precisa ser do colaborador." };
  }
  return { ok: true, messages };
}

/** True when a typed message is over the limit and must not be sent. */
export function exceedsUserMessageLimit(text: string): boolean {
  return text.length > MAX_USER_MESSAGE_CHARS;
}

/** The slice of the conversation the client sends: the last messages, within the server limit. */
export function historyToSend(messages: ChatMessage[]): ChatMessage[] {
  return messages.slice(-MAX_HISTORY_MESSAGES);
}

/** Splits an assistant reply into its body and the trailing "Fonte:" line, when there is one. */
export function splitSource(content: string): { body: string; source: string | null } {
  const lines = content.trimEnd().split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = (lines[i] ?? "").trim();
    if (line.length === 0) continue;
    const match = /^[*_>\s-]*Fonte:[*_\s]*(.+?)[*_\s]*$/.exec(line);
    if (!match || !match[1]) return { body: content, source: null };
    return { body: lines.slice(0, i).join("\n").trimEnd(), source: match[1] };
  }
  return { body: content, source: null };
}
