import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AlertCircle, Plus, RotateCw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AssistantMessage } from "@/components/chat/AssistantMessage";
import {
  MAX_USER_MESSAGE_CHARS,
  exceedsUserMessageLimit,
  historyToSend,
  type ChatMessage,
} from "@/lib/chat-validation";

const TITLE = "Assistente Nexa";
const DESCRIPTION =
  "Copiloto interno para consultar políticas e procedimentos da Nexa Logística.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const SUGGESTIONS = [
  "Como posso dividir minhas férias?",
  "Quais EPIs preciso para entrar na doca?",
  "Qual o limite de reembolso para jantar em viagem?",
  "Esqueci minha senha, o que faço?",
];

const GENERIC_ERROR = "Não foi possível obter a resposta. Verifique sua conexão e tente novamente.";

async function requestAnswer(
  messages: ChatMessage[],
  signal: AbortSignal,
  onDelta: (text: string) => void,
) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: historyToSend(messages) }),
    signal,
  });
  if (!response.ok || !response.body) {
    let message = GENERIC_ERROR;
    try {
      const data: unknown = await response.json();
      if (data && typeof data === "object" && "error" in data && typeof data.error === "string") {
        message = data.error;
      }
    } catch {
      // keep the generic message
    }
    throw new Error(message);
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  const handleLine = (line: string) => {
    if (!line.trim()) return;
    const data: unknown = JSON.parse(line);
    if (!data || typeof data !== "object") return;
    if ("error" in data && typeof data.error === "string") throw new Error(data.error);
    if ("delta" in data && typeof data.delta === "string") onDelta(data.delta);
  };
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let newline = buffer.indexOf("\n");
    while (newline !== -1) {
      handleLine(buffer.slice(0, newline));
      buffer = buffer.slice(newline + 1);
      newline = buffer.indexOf("\n");
    }
  }
  handleLine(buffer);
}

function Index() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [partial, setPartial] = useState("");
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, partial, sending, error]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function run(history: ChatMessage[]) {
    const controller = new AbortController();
    abortRef.current = controller;
    setSending(true);
    setError(null);
    setPartial("");
    let text = "";
    try {
      await requestAnswer(history, controller.signal, (delta) => {
        text += delta;
        setPartial(text);
      });
      if (controller.signal.aborted) return;
      if (!text.trim()) throw new Error(GENERIC_ERROR);
      setMessages([...history, { role: "assistant", content: text }]);
    } catch (caught) {
      if (controller.signal.aborted) return;
      setError(
        caught instanceof Error && caught.name !== "TypeError" && caught.name !== "SyntaxError"
          ? caught.message
          : GENERIC_ERROR,
      );
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setPartial("");
        setSending(false);
      }
    }
  }

  function send(text: string) {
    if (exceedsUserMessageLimit(text)) return;
    const content = text.trim();
    if (!content || sending) return;
    // A failed question stays on screen; a new one replaces it instead of piling up unanswered turns.
    const base = error && messages[messages.length - 1]?.role === "user" ? messages.slice(0, -1) : messages;
    const history: ChatMessage[] = [...base, { role: "user", content }];
    setMessages(history);
    setDraft("");
    void run(history);
  }

  function newConversation() {
    abortRef.current?.abort();
    abortRef.current = null;
    setMessages([]);
    setDraft("");
    setPartial("");
    setError(null);
    setSending(false);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    send(draft);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send(draft);
    }
  }

  const empty = messages.length === 0;
  const overLimit = exceedsUserMessageLimit(draft);

  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <header className="shrink-0 bg-header text-header-foreground">
        <div className="mx-auto grid w-full max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:py-4">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold tracking-tight sm:text-xl">
              Assistente Nexa
            </h1>
            <p className="text-xs text-header-muted sm:text-sm">
              Políticas e procedimentos da Nexa Logística
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={newConversation}
            className="shrink-0 border-header-border bg-transparent text-header-foreground hover:bg-header-hover hover:text-header-foreground"
          >
            <Plus className="size-4" aria-hidden="true" />
            Nova conversa
          </Button>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-4 py-6">
          {empty ? (
            <section className="pt-4 sm:pt-12">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Olá. Como posso ajudar?
              </h2>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">
                Tire dúvidas sobre as políticas e os procedimentos internos da Nexa Logística.
                Escreva sua pergunta ou comece por uma das sugestões abaixo.
              </p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {SUGGESTIONS.map((suggestion) => (
                  <li key={suggestion}>
                    <button
                      type="button"
                      onClick={() => send(suggestion)}
                      disabled={sending}
                      className="h-full w-full rounded-lg border border-border bg-card px-4 py-3 text-left text-sm font-medium text-card-foreground shadow-xs transition-colors hover:border-primary hover:bg-accent focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-60"
                    >
                      {suggestion}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <ol className="space-y-5" aria-label="Conversa">
              {messages.map((message, index) =>
                message.role === "user" ? (
                  <li key={index} className="flex justify-end">
                    <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground sm:text-base">
                      {message.content}
                    </div>
                  </li>
                ) : (
                  <li key={index} data-testid="resposta" className="flex justify-start">
                    <div className="min-w-0 max-w-[92%] rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3 text-sm text-card-foreground shadow-xs sm:text-base">
                      <AssistantMessage content={message.content} />
                    </div>
                  </li>
                ),
              )}
              {sending ? (
                <li className="flex justify-start">
                  <div className="min-w-0 max-w-[92%] rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3 text-sm text-card-foreground shadow-xs sm:text-base">
                    {partial ? <AssistantMessage content={partial} /> : null}
                    <div
                      role="status"
                      className={`flex items-center gap-2 text-sm text-muted-foreground ${partial ? "mt-3" : ""}`}
                    >
                      <span className="flex gap-1" aria-hidden="true">
                        <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground" />
                        <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground [animation-delay:200ms]" />
                        <span className="size-1.5 animate-pulse rounded-full bg-muted-foreground [animation-delay:400ms]" />
                      </span>
                      Gerando resposta...
                    </div>
                  </div>
                </li>
              ) : null}
              {error ? (
                <li>
                  <div
                    role="alert"
                    className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">Não foi possível responder</p>
                      <p className="mt-0.5 text-muted-foreground">{error}</p>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="mt-3"
                        onClick={() => void run(messages)}
                      >
                        <RotateCw className="size-4" aria-hidden="true" />
                        Tentar novamente
                      </Button>
                    </div>
                  </div>
                </li>
              ) : null}
            </ol>
          )}
          <div ref={endRef} />
        </div>
      </main>

      <div className="shrink-0 border-t border-border bg-card">
        <form onSubmit={onSubmit} className="mx-auto w-full max-w-3xl px-4 pt-3">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
            <div className="min-w-0">
              <label htmlFor="mensagem" className="sr-only">
                Mensagem
              </label>
              <Textarea
                id="mensagem"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={onKeyDown}
                aria-invalid={overLimit}
                aria-describedby={overLimit ? "mensagem-limite" : undefined}
                rows={2}
                placeholder="Escreva sua pergunta..."
                className="max-h-40 resize-none bg-background"
              />
            </div>
            <Button
              type="submit"
              disabled={sending || overLimit || draft.trim().length === 0}
              className="shrink-0"
            >
              <Send className="size-4" aria-hidden="true" />
              Enviar
            </Button>
          </div>
          <div className="mt-1 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 text-xs">
            <p id="mensagem-limite" role="alert" className="min-w-0 text-destructive">
              {overLimit
                ? `Sua mensagem passou de ${MAX_USER_MESSAGE_CHARS} caracteres. Reduza o texto para enviar.`
                : null}
            </p>
            <p
              className={`tabular-nums ${overLimit ? "font-medium text-destructive" : "text-muted-foreground"}`}
              aria-live="off"
              data-testid="contador"
            >
              {draft.length}/{MAX_USER_MESSAGE_CHARS}
            </p>
          </div>
        </form>
        <footer className="mx-auto w-full max-w-3xl px-4 pb-3 pt-1 text-center text-xs text-muted-foreground">
          Empresa fictícia criada para fins acadêmicos. Respostas geradas por IA podem conter
          erros: confira a fonte citada.
        </footer>
      </div>
    </div>
  );
}
