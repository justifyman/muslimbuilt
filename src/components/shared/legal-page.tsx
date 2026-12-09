import { PageHeader } from "@/components/shared/page-header";
import { CONTACT_EMAIL, LEGAL_UPDATED } from "@/lib/legal";

/** The frame the privacy policy and the terms share: a header, the date they last changed, then the text. */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <PageHeader title={title} description={`Last updated ${LEGAL_UPDATED}`} />
      <article className="prose-muslimbuilt max-w-2xl py-6 text-content [&_h2]:text-[17px] [&_h2]:tracking-[-0.01em] [&_h2]:text-foreground">
        <p className="text-[13px] text-muted-foreground sm:hidden">Last updated {LEGAL_UPDATED}</p>
        {children}
      </article>
    </>
  );
}

/** "email us at …", or a plain "contact us" until CONTACT_EMAIL is set (capitalised when the prefix is). */
export function ContactUs({ prefix = "email us at" }: { prefix?: string }) {
  if (!CONTACT_EMAIL) return <>{/^[A-Z]/.test(prefix) ? "Contact us" : "contact us"}</>;
  return (
    <>
      {prefix} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
    </>
  );
}
