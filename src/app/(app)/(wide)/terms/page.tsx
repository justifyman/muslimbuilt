import type { Metadata } from "next";
import Link from "next/link";
import { ContactUs, LegalPage } from "@/components/shared/legal-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The rules for using muslimbuilt: your account, what you post, community standards and the directory.",
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service">
      <p>
        These terms are the agreement between you and muslimbuilt when you use the site. By creating an account or using muslimbuilt,
        you agree to them and to our <Link href="/privacy">Privacy Policy</Link>. If you don&apos;t agree, please don&apos;t use the
        site.
      </p>

      <h2>Your account</h2>
      <ul>
        <li>You must be at least 13, or the minimum age to use online services without a parent&apos;s consent where you live.</li>
        <li>Give accurate details, keep your password to yourself, and tell us if you think someone else has used your account.</li>
        <li>You&apos;re responsible for what happens on your account. One person per account, and don&apos;t pretend to be someone else.</li>
      </ul>

      <h2>What you post</h2>
      <p>
        You keep ownership of everything you post. So that we can run the site, you give muslimbuilt a worldwide, non-exclusive,
        royalty-free licence to store, display, reproduce and distribute it on muslimbuilt, including in previews when someone shares a
        link. This licence ends when you delete the content, except for copies that briefly remain in backups.
      </p>
      <p>
        Only post what you have the right to share. That means your own work, or work you have permission to show, such as client
        projects. Ask before posting photos of other people.
      </p>

      <h2>Community standards</h2>
      <p>muslimbuilt should be a place of good adab. Don&apos;t use it to:</p>
      <ul>
        <li>post anything illegal, or encourage anyone to break the law;</li>
        <li>harass, threaten, demean or spread hatred against anyone, Muslim or not;</li>
        <li>post sexual or graphically violent content;</li>
        <li>spam, scam, or post misleading listings, opportunities or collaborations;</li>
        <li>infringe anyone&apos;s copyright, trademarks or other rights;</li>
        <li>share someone else&apos;s private information without their permission;</li>
        <li>impersonate a person or organisation, or misrepresent your connection to one;</li>
        <li>
          interfere with the site, for example by probing its security, spreading malware, scraping it in bulk, or creating accounts
          automatically.
        </li>
      </ul>

      <h2>Moderation</h2>
      <p>
        Forum moderators can remove posts in their communities, and our admins can remove any content or suspend any account that
        breaks these terms or puts other people at risk. We try to be fair, but we aren&apos;t obliged to host anything. If you think we
        got something wrong, <ContactUs />.
      </p>

      <h2>The directory</h2>
      <p>
        Directory listings are for discovery. Being listed is not an endorsement by muslimbuilt, and we don&apos;t check every claim a
        listing makes. Some listings are added by the muslimbuilt team so people can find well-known apps and resources. Their names and
        logos belong to their owners and are shown only to identify them. We aren&apos;t affiliated with them unless a listing says so.
        If you own one of them and want it changed, handed to you or removed, <ContactUs />.
      </p>

      <h2>Opportunities and collaborations</h2>
      <p>
        We don&apos;t vet the people or organisations who post jobs, gigs or collaboration requests, and we aren&apos;t a party to any
        agreement you make with them. Do your own checks, and never send money or sensitive documents to someone you haven&apos;t
        verified.
      </p>

      <h2>The service</h2>
      <p>
        muslimbuilt is provided as it is and as available. We work to keep it running and secure, but we can&apos;t promise it will
        always be available, error-free, or that content will never be lost. Keep your own copies of anything important. We may change,
        add or remove features, or stop the service, at any time.
      </p>
      <p>
        To the fullest extent the law allows, muslimbuilt is not liable for indirect or consequential losses, for content posted by
        other people, or for anything that happens on websites we link to. Nothing in these terms limits liability that can&apos;t be
        limited by law.
      </p>

      <h2>Ending your use</h2>
      <p>
        You can stop using muslimbuilt at any time. To delete your account and what you&apos;ve posted, <ContactUs />. We may suspend or
        close accounts that break these terms.
      </p>

      <h2>Changes to these terms</h2>
      <p>
        We may update these terms as muslimbuilt grows. We&apos;ll change the date at the top, and post a notice on the site for
        significant changes. If you keep using muslimbuilt after a change, the new terms apply.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms? <ContactUs prefix="Email us at" />.
      </p>
    </LegalPage>
  );
}
