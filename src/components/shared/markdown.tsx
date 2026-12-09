import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

/** Renders user-written markdown safely (raw HTML is never rendered). */
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("prose-muslimbuilt", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer nofollow ugc">
              {children}
            </a>
          ),
          // Images in markdown are not allowed (uploads go through the media field).
          img: ({ alt }) => <span className="text-muted-foreground">[{alt || "image"}]</span>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
