import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Terms and Privacy Policy",
  description:
    "Terms of Service and Privacy Policy for Braindance, including account use, content, purchases, and how we handle personal information.",
};

const LAST_UPDATED = "January 1, 2027";

const toc = [
  { href: "#terms", label: "Terms of Service" },
  { href: "#privacy", label: "Privacy Policy" },
  { href: "#contact", label: "Contact" },
] as const;

function Section({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 className="text-lg font-semibold tracking-[-0.02em] text-zinc-900 dark:text-zinc-50">
        {title}
      </h2>
      <div className="mt-3 space-y-3 text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">
        {children}
      </div>
    </section>
  );
}

export default function PolicyPage() {
  return (
    <div className="relative text-zinc-900 dark:text-zinc-100">
      <section className="container mx-auto px-4 py-10 md:py-16">
        <article className="mx-auto max-w-3xl rounded-2xl p-6 glass-bends sm:p-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-400">
            Legal
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-[-0.04em] text-zinc-900 dark:text-zinc-50 sm:text-4xl">
            Terms of Service and Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
            Last updated: {LAST_UPDATED}
          </p>
          <p className="mt-5 text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">
            These terms govern your use of Braindance, including the website,
            accounts, saved collections, streaming pages, and merchandise shop.
            Please read them before creating an account or placing an order.
          </p>

          <nav
            aria-label="Policy sections"
            className="mt-8 flex flex-wrap gap-2 border-y border-black/8 py-4 dark:border-white/10"
          >
            {toc.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full border border-black/10 bg-white/70 px-3 py-1.5 text-sm font-medium text-zinc-700 transition-colors hover:border-brand-from/40 hover:text-zinc-900 dark:border-white/12 dark:bg-white/8 dark:text-zinc-200 dark:hover:text-zinc-50"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-10 space-y-10">
            <div id="terms" className="scroll-mt-28">
              <h2 className="text-2xl font-bold tracking-[-0.03em] text-zinc-900 dark:text-zinc-50">
                Terms of Service
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">
                By accessing or using Braindance, you agree to these Terms of
                Service. If you do not agree, do not use the service.
              </p>
            </div>

            <Section title="1. The service">
              <p>
                Braindance helps people discover and watch DJ sets, save
                collections and moments, and, where available, purchase
                merchandise. Features may change as the product evolves.
              </p>
            </Section>

            <Section title="2. Accounts">
              <p>
                You may browse much of the catalog without an account. Saving
                crates, moments, and a listening profile requires an account.
                You are responsible for the accuracy of the information you
                provide and for keeping your login credentials confidential.
              </p>
              <p>
                You must be at least 13 years old to create an account. If you
                are under 18, you may use Braindance only with the involvement
                of a parent or guardian.
              </p>
            </Section>

            <Section title="3. Acceptable use">
              <p>You agree not to:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li>Use the service for unlawful, harassing, or harmful activity</li>
                <li>Attempt to access accounts, data, or systems without authorization</li>
                <li>Interfere with the operation, security, or availability of the service</li>
                <li>Upload content you do not have the right to share</li>
                <li>Scrape, copy, or redistribute the catalog except as the product allows</li>
              </ul>
              <p>
                We may suspend or terminate access if we reasonably believe
                these terms have been violated.
              </p>
            </Section>

            <Section title="4. Content">
              <p>
                DJ sets and related media may be provided by third parties,
                including embedded players. Braindance does not claim ownership
                of third-party recordings. Availability of a set can change if a
                source removes or restricts it.
              </p>
              <p>
                If you upload photos or other material, you confirm that you
                have the right to share it and that it does not violate these
                terms. We may review, refuse, or remove submissions.
              </p>
            </Section>

            <Section title="5. Purchases">
              <p>
                Merchandise orders are processed through our checkout provider.
                Prices, availability, shipping, and fulfillment details are
                shown at checkout. You are responsible for providing accurate
                contact and shipping information.
              </p>
            </Section>

            <Section title="6. Third-party services">
              <p>
                Braindance relies on third-party services for authentication,
                hosting, payments, analytics, and media playback. Those
                providers process information under their own terms and privacy
                policies.
              </p>
            </Section>

            <Section title="7. Disclaimers">
              <p>
                The service is provided on an “as is” and “as available” basis.
                We do not warrant that Braindance will be uninterrupted, error
                free, or that every set will remain available.
              </p>
            </Section>

            <Section title="8. Limitation of liability">
              <p>
                To the fullest extent permitted by law, Braindance is not liable
                for indirect, incidental, special, or consequential damages, or
                for loss of data, profits, or goodwill arising from your use of
                the service.
              </p>
            </Section>

            <Section title="9. Changes to these terms">
              <p>
                We may update these terms from time to time. The “Last updated”
                date at the top of this page will change when we do. Continued
                use of Braindance after an update constitutes acceptance of the
                revised terms.
              </p>
            </Section>

            <div
              id="privacy"
              className="scroll-mt-28 border-t border-black/8 pt-10 dark:border-white/10"
            >
              <h2 className="text-2xl font-bold tracking-[-0.03em] text-zinc-900 dark:text-zinc-50">
                Privacy Policy
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">
                This Privacy Policy explains what information Braindance
                collects, how we use it, and the choices available to you.
              </p>
            </div>

            <Section title="1. Information we collect">
              <p>Depending on how you use Braindance, we may collect:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li>
                  <span className="font-medium text-zinc-800 dark:text-zinc-100">
                    Account information.
                  </span>{" "}
                  Email address, authentication details, and profile fields such
                  as username, display name, and bio.
                </li>
                <li>
                  <span className="font-medium text-zinc-800 dark:text-zinc-100">
                    Activity on the service.
                  </span>{" "}
                  Saved crates, moments, listening activity used to build your
                  profile, and similar product usage needed to operate those
                  features.
                </li>
                <li>
                  <span className="font-medium text-zinc-800 dark:text-zinc-100">
                    Order information.
                  </span>{" "}
                  Name, email, shipping address, and order details when you
                  purchase merchandise.
                </li>
                <li>
                  <span className="font-medium text-zinc-800 dark:text-zinc-100">
                    Messages you send us.
                  </span>{" "}
                  Contact form submissions, which include your email and
                  message, and feedback submissions.
                </li>
                <li>
                  <span className="font-medium text-zinc-800 dark:text-zinc-100">
                    Uploaded media.
                  </span>{" "}
                  Photos or other files you choose to submit, such as event
                  photos.
                </li>
                <li>
                  <span className="font-medium text-zinc-800 dark:text-zinc-100">
                    Technical and analytics data.
                  </span>{" "}
                  Device and usage information collected through cookies, local
                  storage, and analytics tools to understand traffic and improve
                  the product.
                </li>
              </ul>
            </Section>

            <Section title="2. How we use information">
              <p>We use this information to:</p>
              <ul className="list-disc space-y-2 pl-5">
                <li>Provide, maintain, and secure the service</li>
                <li>Create and manage accounts</li>
                <li>Save collections, moments, and profile preferences</li>
                <li>Process orders and send fulfillment updates</li>
                <li>Respond to contact and feedback messages</li>
                <li>Measure usage and improve Braindance</li>
                <li>Enforce these terms and protect the service</li>
              </ul>
            </Section>

            <Section title="3. Cookies and local storage">
              <p>
                Braindance uses cookies and similar browser storage to keep you
                signed in, remember theme and interface preferences, and support
                analytics. You can clear or block storage in your browser, but
                some features may stop working if you do.
              </p>
            </Section>

            <Section title="4. How we share information">
              <p>
                We do not sell your personal information. We share information
                only as needed to operate Braindance, including with providers
                that handle authentication and databases, payments, analytics,
                and embedded media. We may also disclose information if required
                by law or to protect the rights, safety, and security of
                Braindance and its users.
              </p>
              <p>
                Profile details you choose to make public, such as a display
                name or saved collections on a public profile, may be visible to
                other people.
              </p>
            </Section>

            <Section title="5. Retention and security">
              <p>
                We retain information for as long as needed to provide the
                service, complete orders, resolve disputes, and meet legal
                obligations. We use industry-standard safeguards such as
                encrypted connections and access controls, but no method of
                transmission or storage is completely secure.
              </p>
            </Section>

            <Section title="6. Your choices">
              <p>
                You can update profile details from your account. You may also
                contact us to request access to, correction of, or deletion of
                personal information associated with your account, subject to
                legal and operational requirements.
              </p>
            </Section>

            <Section title="7. Children’s privacy">
              <p>
                Braindance is not directed to children under 13. We do not
                knowingly collect personal information from children under 13.
                If you believe a child has provided personal information, please
                contact us so we can delete it.
              </p>
            </Section>

            <Section title="8. Changes to this policy">
              <p>
                We may update this Privacy Policy as the product or our
                practices change. Material updates will be reflected by the
                “Last updated” date on this page.
              </p>
            </Section>

            <div
              id="contact"
              className="scroll-mt-28 border-t border-black/8 pt-10 dark:border-white/10"
            >
              <h2 className="text-2xl font-bold tracking-[-0.03em] text-zinc-900 dark:text-zinc-50">
                Contact
              </h2>
              <p className="mt-3 text-[15px] leading-7 text-zinc-600 dark:text-zinc-300">
                Questions about these terms or your information can be sent
                through the{" "}
                <Link
                  href="/contact"
                  className="font-medium text-zinc-800 underline underline-offset-2 hover:text-brand-via dark:text-zinc-100"
                >
                  contact page
                </Link>
                .
              </p>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
