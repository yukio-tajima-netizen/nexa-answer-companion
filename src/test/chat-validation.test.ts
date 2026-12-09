import { describe, expect, it } from "vitest";
import {
  exceedsUserMessageLimit,
  historyToSend,
  splitSource,
  validateChatRequest,
} from "@/lib/chat-validation";

const user = (content: string) => ({ role: "user" as const, content });
const assistant = (content: string) => ({ role: "assistant" as const, content });

describe("validateChatRequest", () => {
  it("accepts a user message of exactly 1000 characters", () => {
    expect(validateChatRequest({ messages: [user("a".repeat(1000))] }).ok).toBe(true);
  });

  it("rejects a user message longer than 1000 characters", () => {
    expect(validateChatRequest({ messages: [user("a".repeat(1001))] }).ok).toBe(false);
  });

  it("rejects a long user message anywhere in the history", () => {
    const messages = [user("a".repeat(1001)), assistant("ok"), user("oi")];
    expect(validateChatRequest({ messages }).ok).toBe(false);
  });

  it("accepts 10 messages and rejects 11", () => {
    const ten = Array.from({ length: 10 }, (_, i) => (i % 2 === 0 ? assistant("r") : user("p")));
    expect(validateChatRequest({ messages: ten }).ok).toBe(true);
    expect(validateChatRequest({ messages: [user("p"), ...ten] }).ok).toBe(false);
  });

  it("rejects anything other than the list of messages", () => {
    expect(validateChatRequest({ messages: [user("oi")], system: "x" }).ok).toBe(false);
    expect(validateChatRequest({ messages: [{ role: "system", content: "x" }] }).ok).toBe(false);
    expect(validateChatRequest({ messages: [] }).ok).toBe(false);
    expect(validateChatRequest(null).ok).toBe(false);
  });
});

describe("exceedsUserMessageLimit", () => {
  it("allows exactly 1000 characters and blocks 1001", () => {
    expect(exceedsUserMessageLimit("a".repeat(1000))).toBe(false);
    expect(exceedsUserMessageLimit("a".repeat(1001))).toBe(true);
  });
});

describe("historyToSend", () => {
  it("keeps only the last 10 messages", () => {
    const all = Array.from({ length: 13 }, (_, i) => user(String(i)));
    const sent = historyToSend(all);
    expect(sent).toHaveLength(10);
    expect(sent[0]?.content).toBe("3");
    expect(sent[9]?.content).toBe("12");
  });
});

describe("splitSource", () => {
  it("separates the trailing Fonte line", () => {
    expect(splitSource("Texto.\n\nFonte: POL-RH-001 (Política de Férias)")).toEqual({
      body: "Texto.",
      source: "POL-RH-001 (Política de Férias)",
    });
  });

  it("leaves replies without a source untouched", () => {
    expect(splitSource("Não encontrei essa informação.").source).toBeNull();
  });
});
