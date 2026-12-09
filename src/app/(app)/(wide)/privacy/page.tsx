import type { Metadata } from "next";
import Link from "next/link";
import { ContactUs, LegalPage } from "@/components/shared/legal-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What muslimbuilt collects, why, who can see it, and the choices you have.",
};

// Written to match what the code does. If you change what's collected, stored or shared, change this too.
export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy">
      <p>
        muslimbuilt is a place for Muslim makers to share their work: a directory, forums, a gallery, projects, opportunities and
        collaborations. This policy explains what we collect when you use it, why, who can see it, and what you can do about it.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Your account:</strong> your email address, username, display name and password. We store your password only as a
          salted scrypt hash, never the password itself.
        </li>
        <li>
          <strong>Your profile:</strong> whatever you choose to add, such as a photo, banner, headline, bio, location, website, social
          links, skills and interests.
        </li>
        <li>
          <strong>What you post:</strong> directory listings, forum posts, comments, gallery work, projects, opportunities,
          collaborations, and the communities you create or moderate.
        </li>
        <li>
          <strong>Your activity:</strong> upvotes, likes, saves, collections, follows and community memberships, and the notifications
          they create.
        </li>
        <li>
          <strong>Sign-in sessions:</strong> when you log in, we put a random token in a cookie on your device. Our database keeps only
          a hash of it, linked to your account, with an expiry date. Sessions last 30 days, or until you log out.
        </li>
        <li>
          <strong>Abuse protection:</strong> to slow down password guessing and spam, we count recent requests per IP address and per
          account. Each counter is deleted about a day after its time window ends.
        </li>
      </ul>
      <p>
        Images you upload are re-encoded on our server, which strips embedded metadata such as camera details and GPS location. Videos
        are stored exactly as you upload them, so remove location data from a video first if that matters to you.
      </p>

      <h2>What we don&apos;t do</h2>
      <p>
        We don&apos;t show ads. We don&apos;t sell or rent your personal data. We don&apos;t use third-party analytics, tracking pixels
        or advertising cookies, and we don&apos;t send marketing email.
      </p>

      <h2>What other people can see</h2>
      <p>
        Your profile, username and display name, and everything you post, are public. Anyone can see them without an account, and
        search engines may index them. That includes who you follow and who follows you, and the counts of upvotes and likes.
      </p>
      <p>
        Your email address and password are never shown. Your saves are visible only to you, and so are collections you mark as
        private.
      </p>

      <h2>Cookies</h2>
      <p>
        We set one cookie, <code>muslimbuilt_session</code>, which keeps you logged in. It is strictly necessary for the site to work,
        can&apos;t be read by scripts on the page, and is deleted when you log out or after 30 days. We set no other cookies.
      </p>

      <h2>Who handles data for us</h2>
      <p>
        Our database and uploaded files are hosted by Supabase, and the site runs on our hosting provider&apos;s servers. They process
        data only to provide those services to us. Profiles and directory listings link to other websites, which have their own privacy
        policies.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep your account and what you post for as long as your account exists. When you delete something you posted, it is removed
        from the site. A deleted comment leaves a &ldquo;deleted&rdquo; placeholder so the conversation still makes sense, but its text
        is erased.
      </p>
      <p>
        To delete your whole account, <ContactUs /> from the email address on the account. We&apos;ll delete it along with everything
        you posted. Copies can remain in our hosting provider&apos;s backups for a short time before they are overwritten.
      </p>

      <h2>Your choices and rights</h2>
      <p>
        You can see and change your profile at any time in <Link href="/settings/profile">Settings</Link>. For a copy of your data, to
        correct something you can&apos;t edit yourself, or to delete your account, <ContactUs />.
      </p>
      <p>
        Depending on where you live (for example, under the UK or EU GDPR), you may have the right to access, correct, delete, restrict
        or object to the use of your data, to receive a copy of it, and to complain to your data protection authority. We use your data
        to provide the service you signed up for, and to keep it secure and free of abuse.
      </p>

      <h2>Children</h2>
      <p>
        muslimbuilt is not meant for children under 13, or under the minimum age to use online services without a parent&apos;s
        consent where you live. If you believe a child has made an account, <ContactUs /> and we&apos;ll remove it.
      </p>

      <h2>Security</h2>
      <p>
        Passwords are hashed, the session cookie is sent only over secure connections, and the database refuses all access through
        Supabase&apos;s public API, so only our own server can reach it. No system is perfectly secure, so please use a password you don&apos;t use anywhere else.
      </p>

      <h2>Changes to this policy</h2>
      <p>
        If we change this policy, we&apos;ll update the date at the top. If a change affects how your data is used in a meaningful
        way, we&apos;ll also post a notice on the site.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about your privacy? <ContactUs prefix="Email us at" />. See also our <Link href="/terms">Terms of Service</Link>.
      </p>
    </LegalPage>
  );
}
