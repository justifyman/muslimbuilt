"use client";

import { Eye, PenLine } from "@/components/icons";
import { useState } from "react";
import { Markdown } from "@/components/shared/markdown";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

/** Textarea with a Write / Preview toggle; Markdown is rendered with the site's prose styles. */
export function MarkdownEditor({
  id,
  value,
  onChange,
  placeholder,
  rows = 8,
  maxLength,
  invalid,
}: {
  id?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  invalid?: boolean;
}) {
  const [preview, setPreview] = useState(false);
  return (
    <div className="overflow-hidden rounded-md border aria-invalid:border-destructive" aria-invalid={invalid || undefined}>
      <div className="flex items-center gap-1 border-b bg-muted/40 px-2 py-1">
        <Button type="button" size="xs" variant={preview ? "ghost" : "secondary"} onClick={() => setPreview(false)}>
          <PenLine /> Write
        </Button>
        <Button type="button" size="xs" variant={preview ? "secondary" : "ghost"} onClick={() => setPreview(true)}>
          <Eye /> Preview
        </Button>
        <span className="ml-auto pr-1 text-xs text-muted-foreground">Markdown supported</span>
      </div>
      {preview ? (
        <div className="min-h-40 p-3">
          {value.trim() ? <Markdown>{value}</Markdown> : <p className="text-sm text-muted-foreground">Nothing to preview.</p>}
        </div>
      ) : (
        <Textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          maxLength={maxLength}
          placeholder={placeholder}
          className="min-h-40 rounded-none border-0 shadow-none focus-visible:ring-0"
        />
      )}
    </div>
  );
}
