/** Shown at the top of the privacy policy and the terms; change it whenever either page changes. */
export const LEGAL_UPDATED = "9 December 2026";

/**
 * Where people write for account deletion, data requests and listing removals. Set CONTACT_EMAIL
 * (see .env.example); until it's set, the pages say "contact us" without an address.
 */
export const CONTACT_EMAIL = process.env.CONTACT_EMAIL?.trim() || null;
