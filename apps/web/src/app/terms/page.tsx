import type { Metadata } from "next";
import Link from "next/link";

import {
  LEGAL_LINK,
  LegalEmail,
  LegalList,
  LegalPage,
  type LegalSection,
} from "@/components/marketing/legal-page";
import { legal } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The agreement between you and ${legal.entity} when you pay to watch a domain.`,
};

const SECTIONS: readonly LegalSection[] = [
  {
    id: "service",
    heading: "What Domainwatch does",
    body: (
      <>
        <p>
          You give us a domain name. We check its public registry record on a
          regular schedule, and we email you when that record changes in a way
          you would want to know about: the domain expires, it enters a
          redemption or deletion period, or it becomes available to register.
        </p>
        <p>
          That is the whole service. We are a notification service and nothing
          more.
        </p>
      </>
    ),
  },
  {
    id: "not",
    heading: "What Domainwatch does not do",
    body: (
      <>
        <p>
          This section matters more than the rest, so it comes early. We do not:
        </p>
        <LegalList
          items={[
            "Register, buy, backorder, or attempt to acquire any domain on your behalf. When we email you that a domain is available, you go and register it yourself, at a registrar, in competition with everyone else who wants it.",
            "Guarantee you will get the domain. Expiring domains are frequently caught by drop-catch services within seconds. Our email tells you what happened; it does not reserve anything.",
            "Guarantee the timing or delivery of any alert. We check on a schedule, registries publish on their own schedule, and email can be delayed or filtered. Treat an alert as useful information, not as a deadline you can rely on.",
            "Guarantee the accuracy of registry data. We report what the public registry tells us. Some registries publish less than others, some publish stale dates, and some do not publish at all.",
          ]}
        />
        <p>
          If you need a domain acquired the instant it drops, you want a
          drop-catch or backorder service, not this one.
        </p>
      </>
    ),
  },
  {
    id: "payment",
    heading: "Price, renewal, and cancellation",
    body: (
      <>
        <p>
          One watch covers one domain and costs {legal.price} per{" "}
          {legal.interval}. Payment is taken by Stripe, on Stripe&rsquo;s own
          checkout page. We never see or store your card number.
        </p>
        <p>
          A watch is a subscription: it renews automatically each{" "}
          {legal.interval} at the same price until you cancel. Cancel by
          emailing <LegalEmail /> from the address you paid with. The watch keeps
          running until the end of the period you have already paid for, and
          then stops.
        </p>
        <p>
          If we ever change the price, the change applies to renewals after we
          have told you, not to a period you have already paid for.
        </p>
      </>
    ),
  },
  {
    id: "refunds",
    heading: "Refunds",
    body: (
      <>
        <p>
          If the service does not work as described above — we did not check
          your domain, or we missed a change we should have caught — email{" "}
          <LegalEmail /> and we will refund you.
        </p>
        <p>
          We do not refund because you did not win a domain. Losing a contested
          drop is the expected outcome and is outside our control; see{" "}
          <a href="#not" className={LEGAL_LINK}>
            what Domainwatch does not do
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "your-part",
    heading: "Your side of it",
    body: (
      <>
        <p>By paying for a watch, you are telling us that:</p>
        <LegalList
          items={[
            "The email address you gave Stripe is one you control and read.",
            "You are old enough to enter a contract where you live.",
            "You are not using the service to harass whoever holds the domain, and you will not use our alerts as part of any unlawful scheme.",
          ]}
        />
        <p>
          You may watch a domain that somebody else owns — that is the normal
          case, and public registry data is public. What you may not do is use
          what we tell you to target its owner.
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
          The home page lists the domains currently being watched. Your email
          address is never shown, and the list is never tied back to who is
          watching what. But the domain name itself is public.
        </p>
        <p>
          If you would rather your domain not appear there, email{" "}
          <LegalEmail /> and we will hide it. See the{" "}
          <Link href="/privacy" className={LEGAL_LINK}>
            privacy policy
          </Link>{" "}
          for what we hold and why.
        </p>
      </>
    ),
  },
  {
    id: "availability",
    heading: "Availability and changes",
    body: (
      <>
        <p>
          We run this on the ordinary internet. It will sometimes be down, and
          we do not promise a particular uptime.
        </p>
        <p>
          We may change how the service works. If a change makes it materially
          worse for you, email <LegalEmail /> and we will refund the unused part
          of your period. If we shut the service down, we will email everyone
          with an active watch and refund the unused part of the period.
        </p>
      </>
    ),
  },
  {
    id: "ending",
    heading: "Ending a watch",
    body: (
      <>
        <p>
          You can cancel at any time, for any reason, by email. We may end a
          watch if payment fails and is not fixed, or if you are using the
          service for something covered by{" "}
          <a href="#your-part" className={LEGAL_LINK}>
            your side of it
          </a>
          . If we end a watch and you have not broken those terms, we refund the
          unused part of the period.
        </p>
      </>
    ),
  },
  {
    id: "liability",
    heading: "Liability",
    body: (
      <>
        <p>
          The service is provided as it is. To the fullest extent the law where
          you live allows, {legal.entity} is not liable for a domain you did not
          get, a business opportunity you missed, or any other indirect or
          consequential loss.
        </p>
        <p>
          Where we are liable, our total liability to you is capped at what you
          have paid us in the twelve months before the claim. Given the price,
          that is a small number, and it is the trade you are making for a{" "}
          {legal.price} service.
        </p>
        <p>
          Nothing here excludes liability that cannot lawfully be excluded,
          including for fraud. Some jurisdictions do not allow these limits, in
          which case they apply to you only as far as they lawfully can.
        </p>
      </>
    ),
  },
  {
    id: "law",
    heading: "Governing law and contact",
    body: (
      <>
        <p>
          These terms are governed by the law of {legal.governingState},{" "}
          {legal.governingCountry}, without regard to its conflict-of-laws
          rules.
        </p>
        <p>
          Before filing anything, email <LegalEmail />. Nearly everything at this
          price is a misunderstanding that one reply fixes.
        </p>
        <p>
          If we change these terms, we will update the effective date at the top
          and email anyone with an active watch when the change is material.
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      lede={`The deal between you and ${legal.entity}, written to be read. If anything below is unclear, ask us and we will fix the wording.`}
      sections={SECTIONS}
    />
  );
}
