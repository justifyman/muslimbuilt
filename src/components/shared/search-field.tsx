import { Search } from "@/components/icons";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/** The one search box used in page headers. A plain GET form, so it works without JS. */
export function SearchField({
  action,
  placeholder,
  defaultValue,
  hidden = {},
  className,
}: {
  action: string;
  placeholder: string;
  defaultValue?: string;
  /** Filters to keep when searching. */
  hidden?: Record<string, string | undefined>;
  className?: string;
}) {
  return (
    <form action={action} role="search" className={cn("relative min-w-0 flex-1 basis-64", className)}>
      {Object.entries(hidden).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input key={defaultValue} name="q" defaultValue={defaultValue} placeholder={placeholder} aria-label={placeholder} className="h-9 rounded-lg border-input bg-background pl-9 text-[14px] shadow-xs placeholder:text-faint focus-visible:border-foreground/30 focus-visible:ring-0" />
    </form>
  );
}
