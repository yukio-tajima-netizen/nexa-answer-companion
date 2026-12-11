import { createFileRoute } from "@tanstack/react-router";
import {
  GatewayError,
  PaymentRequiredError,
  RateLimitError,
  streamResponse,
} from "@lovable.dev/ai-gateway";
import { SUMMARY_INSTRUCTIONS, buildSummaryInput } from "@/lib/summary-prompt.server";
import { validateSummaryRequest } from "@/lib/chat-validation";
import { RATE_LIMIT_MESSAGE, clientAddress, takeMessageSlot } from "@/lib/rate-limit.server";

function jsonError(status: number, error: string, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

function describeModelError(error: unknown): { status: number; message: string } {
  if (error instanceof RateLimitError) {
    return {
      status: 429,
      message:
        "O assistente atingiu o limite de uso no momento. Aguarde um instante e tente novamente.",
    };
  }
  if (error instanceof PaymentRequiredError) {
    return {
      status: 402,
      message: "O saldo de uso da IA acabou. Avise o responsável pelo aplicativo.",
    };
  }
  if (error instanceof GatewayError) {
    console.error("summary gateway error", error.toJSON());
    return {
      status: 502,
      message:
        "Não foi possível falar com o serviço de IA. Verifique sua conexão e tente novamente.",
    };
  }
  console.error("summary unexpected error", error);
  return { status: 500, message: "Ocorreu um erro inesperado ao gerar o resumo. Tente novamente." };
}

// Resumo da conversa. Mesmo formato de streaming de /api/chat e o mesmo limite por hora:
// cada resumo conta como uma mensagem.
export const Route = createFileRoute("/api/summary")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return jsonError(400, "Requisição inválida: o corpo precisa ser JSON.");
        }
        const validation = validateSummaryRequest(body);
        if (!validation.ok) return jsonError(400, validation.error);

        const slot = takeMessageSlot(clientAddress(request));
        if (!slot.allowed) {
          return jsonError(429, RATE_LIMIT_MESSAGE, {
            "Retry-After": String(slot.retryAfterSeconds),
          });
        }

        let events;
        try {
          events = await streamResponse({
            model: "openai/gpt-6-astra",
            instructions: SUMMARY_INSTRUCTIONS,
            input: [{ role: "user", content: buildSummaryInput(validation.messages) }],
            reasoning: { effort: "low" },
          });
        } catch (error) {
          const { status, message } = describeModelError(error);
          return jsonError(status, message);
        }

        const encoder = new TextEncoder();
        const stream = new ReadableStream<Uint8Array>({
          async start(controller) {
            const send = (line: { delta: string } | { error: string }) =>
              controller.enqueue(encoder.encode(JSON.stringify(line) + "\n"));
            let produced = false;
            try {
              for await (const event of events) {
                if (event.type === "response.output_text.delta" && event.delta) {
                  produced = true;
                  send({ delta: event.delta });
                }
              }
              if (!produced) {
                send({ error: "O assistente não devolveu o resumo. Tente novamente." });
              }
            } catch (error) {
              send({ error: describeModelError(error).message });
            } finally {
              controller.close();
            }
          },
        });

        return new Response(stream, {
          headers: {
            "Content-Type": "application/x-ndjson; charset=utf-8",
            "Cache-Control": "no-store",
          },
        });
      },
    },
  },
});
