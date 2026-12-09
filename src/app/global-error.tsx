"use client";

import "./globals.css";

/** Last-resort boundary for errors in the root layout itself. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="grid min-h-dvh place-items-center bg-background p-6 font-sans text-foreground">
        <div className="max-w-sm text-center">
          <h1 className="text-2xl font-bold tracking-tight">muslimbuilt hit an unexpected error</h1>
          <p className="mt-2 text-[14px] text-muted-foreground">Please try again. If it keeps happening, come back in a few minutes.</p>
          <button onClick={() => retry()} className="mt-5 h-10 rounded-md bg-primary px-5 text-[14px] font-semibold text-primary-foreground">
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
