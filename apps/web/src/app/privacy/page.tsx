import type { Metadata } from "next";
import Link from "next/link";

import {
  LEGAL_LINK,
  LegalEmail,
  LegalList,
  LegalPage,
  type LegalSection,
} from "@/components/marketing/legal-page";
import { legal, PROCESSORS } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `What ${legal.entity} collects when you watch a domain, why, and how to have it deleted.`,
};

const SECTIONS: readonly LegalSection[] = [
  {
    id: "collect",
    heading: "What we collect",
    body: (
      <>
        <p>Two things, and they are the two things the service needs:</p>
        <LegalList
          items={[
            <>
              <strong className="text-foreground">
                The domain you asked us to watch.
              </strong>{" "}
              You type it on the home page. We normalise it — lowercase, strip
              the scheme and any <code className="font-mono text-sm">www.</code>{" "}
              — and pass it to Stripe so it comes back to us with your payment.
            </>,
            <>
              <strong className="text-foreground">Your email address.</strong>{" "}
              Stripe collects it at checkout and passes it to us. We never see
              your card number.
            </>,
          ]}
        />
        <p>
          Alongside those we keep the Stripe customer and subscription IDs, so
          we know the watch is paid for, and the ordinary web server request
          logs that any site keeps.
        </p>
      </>
    ),
  },
  {
    id: "not",
    heading: "What we do not collect",
    body: (
      <>
        <p>
          There is no account and no password. There is no analytics script, no
          advertising pixel, and no third-party tracker on this site. We set no
          tracking cookies.
        </p>
        <p>
          We do not buy data about you, we do not sell or rent your email
          address, and we do not use it to market anything other than the watch
          you paid for.
        </p>
      </>
    ),
  },
  {
    id: "why",
    heading: "Why we hold it",
    body: (
      <>
        <p>
          To do the one thing you paid for: check the domain on a schedule and
          email you when its registry record changes. The email address is the
          delivery route; the domain is the subject. Neither is useful to us
          without the other.
        </p>
        <p>
          We also use them to take the renewal payment, to answer you when you
          write in, and to keep the records a business is required to keep.
        </p>
      </>
    ),
  },
  {
    id: "register",
    heading: "The public register",
    body: (
      <>
        <p>
          The home page shows a list of the domains currently being watched,
          with the date each watch started and how many people are watching it.
        </p>
        <p>
          <strong className="text-foreground">
            Your email address is never on that list
          </strong>
          , and nothing on the page connects a domain to the person watching it.
          But the domain name itself is public, so if you would rather nobody
          knew that name was being watched, email <LegalEmail /> and we will
          hide it from the register while keeping the watch running.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    heading: "Who else sees it",
    body: (
      <>
        <p>
          Only the companies that make the service run, and only the part each
          one needs:
        </p>
        <div className="mt-4 space-y-4">
          {PROCESSORS.map((processor) => (
            <div
              key={processor.name}
              className="rounded-xl bg-card p-4 shadow-card"
            >
              <p className="font-semibold text-foreground">{processor.name}</p>
              <p className="mt-1 text-sm">{processor.purpose}</p>
              <p className="mt-1 text-sm text-muted-foreground/80">
                {processor.data}
              </p>
            </div>
          ))}
        </div>
        <p>
          Beyond those, we disclose data only when the law compels it, and we
          will tell you when we are permitted to.
        </p>
      </>
    ),
  },
  {
    id: "retention",
    heading: "How long we keep it",
    body: (
      <>
        <p>
          The watch record — domain, email, payment status — lives as long as
          the watch does. When you cancel, we keep it for 30 days in case you
          change your mind, then delete it.
        </p>
        <p>
          Payment records stay with Stripe for as long as tax and accounting
          rules require, which is outside our control. Server request logs roll
          off within 30 days.
        </p>
      </>
    ),
  },
  {
    id: "rights",
    heading: "Your rights",
    body: (
      <>
        <p>
          Whatever law applies where you live, the practical answer here is the
          same: email <LegalEmail /> from the address you paid with and ask. You
          can ask us to:
        </p>
        <LegalList
          items={[
            "Tell you everything we hold about you. It will be a short list.",
            "Correct an email address or a domain we got wrong.",
            "Delete your data. This cancels the watch, since the data is the watch.",
            "Send you a copy in a portable format.",
            "Stop emailing you.",
          ]}
        />
        <p>
          We answer within 30 days and we do not charge for it. We will not make
          the service worse for you because you asked.
        </p>
      </>
    ),
  },
  {
    id: "security",
    heading: "Security",
    body: (
      <>
        <p>
          Traffic to the site is encrypted in transit. The database is encrypted
          at rest and is reachable only by the application. Card details never
          touch our servers — they go straight from your browser to Stripe.
        </p>
        <p>
          No system is perfect. If you think you have found a problem, email{" "}
          <LegalEmail /> and we will take it seriously.
        </p>
      </>
    ),
  },
  {
    id: "children",
    heading: "Children",
    body: (
      <p>
        This service is not for children, and we do not knowingly collect data
        from anyone under 13. If you believe a child has paid for a watch, email{" "}
        <LegalEmail /> and we will delete the record and refund the payment.
      </p>
    ),
  },
  {
    id: "changes",
    heading: "Changes and contact",
    body: (
      <>
        <p>
          If we change this policy we will update the effective date at the top,
          and email anyone with an active watch when the change is material. We
          will not quietly start doing something with your data that this page
          says we do not do.
        </p>
        <p>
          Everything reaches <LegalEmail />. The{" "}
          <Link href="/terms" className={LEGAL_LINK}>
            terms of service
          </Link>{" "}
          cover the rest of the arrangement.
        </p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      lede="We collect a domain and an email address, because that is what it takes to email you about a domain. Here is the whole of it."
      sections={SECTIONS}
    />
  );
}
