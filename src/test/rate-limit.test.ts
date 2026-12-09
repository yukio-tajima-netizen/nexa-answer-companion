import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@lovable.dev/ai-gateway", () => {
  class GatewayError extends Error {}
  class RateLimitError extends GatewayError {}
  class PaymentRequiredError extends GatewayError {}
  return {
    GatewayError,
    RateLimitError,
    PaymentRequiredError,
    streamResponse: async () =>
      (async function* () {
        yield { type: "response.output_text.delta", delta: "ok" };
      })(),
  };
});

import { RATE_LIMIT_MESSAGE, resetRateLimit, takeMessageSlot } from "@/lib/rate-limit.server";
import { Route } from "@/routes/api/chat";

const HOUR = 60 * 60 * 1000;

beforeEach(() => resetRateLimit());

describe("takeMessageSlot", () => {
  it("allows 20 messages per hour per address and blocks the 21st", () => {
    for (let i = 0; i < 20; i++) expect(takeMessageSlot("1.1.1.1", i).allowed).toBe(true);
    expect(takeMessageSlot("1.1.1.1", 20).allowed).toBe(false);
  });

  it("counts each address separately", () => {
    for (let i = 0; i < 20; i++) takeMessageSlot("1.1.1.1", i);
    expect(takeMessageSlot("2.2.2.2", 20).allowed).toBe(true);
  });

  it("frees a slot once a message is more than an hour old", () => {
    for (let i = 0; i < 20; i++) takeMessageSlot("1.1.1.1", i);
    expect(takeMessageSlot("1.1.1.1", HOUR - 1).allowed).toBe(false);
    expect(takeMessageSlot("1.1.1.1", HOUR).allowed).toBe(true);
  });
});

describe("POST /api/chat", () => {
  type Handler = (ctx: { request: Request }) => Promise<Response>;
  const handlers = (Route.options as unknown as { server: { handlers: { POST: Handler } } }).server
    .handlers;
  const post = (ip: string, body: unknown = { messages: [{ role: "user", content: "oi" }] }) =>
    handlers.POST({
      request: new Request("http://localhost/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", "cf-connecting-ip": ip },
        body: JSON.stringify(body),
      }),
    });

  it("answers the 21st message of an address with 429 and the limit message", async () => {
    for (let i = 0; i < 20; i++) expect((await post("9.9.9.9")).status).toBe(200);
    const blocked = await post("9.9.9.9");
    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toEqual({ error: RATE_LIMIT_MESSAGE });
    expect(RATE_LIMIT_MESSAGE).toBe(
      "Você atingiu o limite de perguntas por hora. Tente novamente mais tarde.",
    );
    expect((await post("8.8.8.8")).status).toBe(200);
  });

  it("does not count rejected requests", async () => {
    for (let i = 0; i < 25; i++) expect((await post("7.7.7.7", { messages: [] })).status).toBe(400);
    expect((await post("7.7.7.7")).status).toBe(200);
  });
});
