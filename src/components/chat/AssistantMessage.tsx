import ReactMarkdown from "react-markdown";
import { FileText } from "lucide-react";
import { splitSource } from "@/lib/chat-validation";

export function AssistantMessage({ content }: { content: string }) {
  const { body, source } = splitSource(content);
  return (
    <div className="min-w-0">
      <div className="chat-markdown">
        <ReactMarkdown>{body}</ReactMarkdown>
      </div>
      {source ? (
        <div
          data-testid="fonte"
          className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2 rounded-md border border-source-border bg-source px-3 py-2 text-sm text-source-foreground"
        >
          <FileText className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p className="min-w-0 break-words">
            <span className="font-semibold">Fonte:</span> {source}
          </p>
        </div>
      ) : null}
    </div>
  );
}
