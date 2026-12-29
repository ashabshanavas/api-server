
import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "../components/header";

export const metadata: Metadata = {
  title: "Terms of Service | Big Dealz",
  description:
    "Read the terms and conditions governing your use of the Big Dealz website and mobile application.",
};

const sections = [
  {
    title: "1. Acceptance of These Terms",
    content: (
      <>
        <p>
          Welcome to Big Dealz, operated by QUANTLOGIC SOLUTIONS LLP ("Big Dealz",
          "we", "our", or "us"). These Terms of Service ("Terms") govern your
          access to and use of the Big Dealz website, mobile application, and
          related services.
        </p>
        <p>
          By accessing or using Big Dealz, you agree to these Terms. If you do
          not agree, please discontinue using our services.
        </p>
        <p>
          These Terms should be read together with our Privacy Policy.
        </p>
      </>
    ),
  },
  {
    title: "2. About Big Dealz",
    content: (
      <>
        <p>
          Big Dealz is a shopping discovery platform designed to help users
          find retailer offers, browse promotional flyers, explore product
          information, compare prices, create shopping lists, and receive
          price-related alerts.
        </p>
        <p>
          Big Dealz is an independent platform. Unless expressly stated
          otherwise, we are not affiliated with, endorsed by, or operated by
          the retailers whose products, brands, flyers, or offers may appear
          on our platform.
        </p>
      </>
    ),
  },
  {
    title: "3. Eligibility and User Responsibilities",
    content: (
      <>
        <p>By using Big Dealz, you agree that you will:</p>
        <ul>
          <li>Use the platform only for lawful purposes.</li>
          <li>Provide accurate information when submitting forms or requests.</li>
          <li>Not misuse, disrupt, or interfere with the operation of our services.</li>
          <li>Not attempt unauthorised access to our systems, accounts, or data.</li>
          <li>Not use automated tools to scrape, copy, or extract platform content without our permission.</li>
          <li>Not upload or distribute malicious software or harmful content.</li>
          <li>Not use Big Dealz to violate the rights of other individuals or businesses.</li>
        </ul>
        <p>
          You are responsible for your use of the platform and for ensuring
          that your activities comply with applicable laws.
        </p>
      </>
    ),
  },
  {
    title: "4. Product Prices, Flyers, and Offers",
    content: (
      <>
        <p>
          Big Dealz displays promotional information, retailer flyers,
          product details, and prices to help users discover shopping deals.
        </p>
        <p>
          While we aim to provide useful and accurate information, prices,
          availability, promotional periods, product descriptions, and
          conditions may change without notice.
        </p>
        <p>
          Retailers are responsible for their own pricing, stock availability,
          promotions, and sales conditions. The final price and availability
          should always be confirmed directly with the relevant retailer.
        </p>
        <p>
          Big Dealz does not guarantee that every offer displayed on the
          platform is current, available at every outlet, or free from errors.
        </p>
      </>
    ),
  },
  {
    title: "5. Shopping Lists and Price Alerts",
    content: (
      <>
        <p>
          Big Dealz may provide features such as shopping lists, saved
          products, product alerts, and price-related notifications.
        </p>
        <p>
          These features are provided to assist your shopping decisions.
          Information and notifications may be delayed, incomplete, or
          inaccurate. We do not guarantee that every price change, promotion,
          or product availability update will be detected or communicated.
        </p>
        <p>
          You are responsible for reviewing your shopping lists and verifying
          product information before making a purchase.
        </p>
      </>
    ),
  },
  {
    title: "6. Retailers and Third-Party Services",
    content: (
      <>
        <p>
          Our platform may display retailer names, trademarks, logos, product
          images, flyers, or links to external websites.
        </p>
        <p>
          Such materials may belong to their respective owners. Their
          appearance on Big Dealz does not necessarily imply a partnership,
          sponsorship, endorsement, or official relationship.
        </p>
        <p>
          We do not control third-party websites, services, products, or
          business practices. Any purchases, transactions, or interactions
          with retailers are between you and the relevant retailer and are
          subject to that retailer's own terms and conditions.
        </p>
      </>
    ),
  },
  {
    title: "7. Intellectual Property",
    content: (
      <>
        <p>
          Unless otherwise indicated, the Big Dealz name, branding, website
          design, application interface, software, original content, and
          platform features are owned by or licensed to QUANTLOGIC SOLUTIONS LLP.
        </p>
        <p>
          You may use Big Dealz for personal, lawful shopping-related purposes.
          You may not copy, reproduce, modify, distribute, sell, reverse
          engineer, or commercially exploit our platform or its original
          materials without prior written permission, except where permitted
          by applicable law.
        </p>
        <p>
          Third-party trademarks, logos, product images, and retailer content
          remain the property of their respective owners.
        </p>
      </>
    ),
  },
  {
    title: "8. Brand Registration and Business Enquiries",
    content: (
      <>
        <p>
          Businesses and retailers may submit requests through our brand
          registration or contact forms.
        </p>
        <p>
          Submitting a request does not guarantee approval, listing,
          partnership, advertising placement, or any commercial arrangement.
          Big Dealz reserves the right to review, accept, reject, or request
          additional information regarding any submission.
        </p>
        <p>
          You confirm that the information you submit is accurate and that
          you are authorised to represent the business where applicable.
        </p>
        <p>
          Any future commercial relationship will be subject to separate
          written agreements where applicable.
        </p>
      </>
    ),
  },
  {
    title: "9. Availability and Changes to Services",
    content: (
      <>
        <p>
          We aim to keep Big Dealz available and functioning, but we do not
          guarantee uninterrupted, error-free, or continuous access.
        </p>
        <p>
          We may update, modify, suspend, restrict, or discontinue any feature
          or part of the platform at any time, including for maintenance,
          security, technical, or business reasons.
        </p>
      </>
    ),
  },
  {
    title: "10. Disclaimers",
    content: (
      <>
        <p>
          Big Dealz is provided on an "as is" and "as available" basis, to the
          extent permitted by applicable law.
        </p>
        <p>
          We make no warranties or guarantees, express or implied, regarding
          the accuracy, completeness, reliability, availability, or suitability
          of the platform or the information displayed on it.
        </p>
        <p>
          Big Dealz is an informational shopping discovery service. We do not
          sell the products displayed by retailers, process retailer purchases,
          or guarantee retailer pricing or stock availability unless a
          particular service expressly states otherwise.
        </p>
      </>
    ),
  },
  {
    title: "11. Limitation of Liability",
    content: (
      <>
        <p>
          To the maximum extent permitted by applicable law, QUANTLOGIC SOLUTIONS LLP
          and Big Dealz shall not be liable for indirect, incidental, special,
          consequential, or punitive losses arising from or related to your
          use of, or inability to use, the platform.
        </p>
        <p>
          This includes losses arising from inaccurate or outdated offer
          information, retailer pricing or stock changes, service interruptions,
          third-party websites, or reliance on information displayed through
          Big Dealz.
        </p>
        <p>
          Nothing in these Terms excludes or limits liability that cannot
          lawfully be excluded or limited under applicable law.
        </p>
      </>
    ),
  },
  {
    title: "12. Indemnification",
    content: (
      <p>
        To the extent permitted by applicable law, you agree to indemnify and
        hold harmless QUANTLOGIC SOLUTIONS LLP, Big Dealz, and their representatives
        against claims, liabilities, damages, and reasonable expenses arising
        from your unlawful use of the platform, your violation of these Terms,
        or your infringement of another person's rights.
      </p>
    ),
  },
  {
    title: "13. Suspension and Termination",
    content: (
      <p>
        We may restrict or suspend access to Big Dealz where we reasonably
        believe that a user has violated these Terms, misused the platform,
        created security risks, or engaged in unlawful activity. We may also
        discontinue the platform or any feature in accordance with applicable
        law.
      </p>
    ),
  },
  {
    title: "14. Privacy",
    content: (
      <p>
        Your use of Big Dealz is also governed by our{" "}
        <Link
          href="/privacy-policy"
          className="text-sky-400 hover:text-sky-300"
        >
          Privacy Policy
        </Link>
        , which explains how we collect, use, and handle personal information.
      </p>
    ),
  },
  {
    title: "15. Changes to These Terms",
    content: (
      <p>
        We may revise these Terms from time to time to reflect changes in our
        services, operations, or applicable legal requirements. Updated Terms
        will be published on this page with a revised effective date. Your
        continued use of Big Dealz after changes take effect constitutes
        acceptance of the updated Terms, to the extent permitted by applicable
        law.
      </p>
    ),
  },
  {
    title: "16. Governing Law and Disputes",
    content: (
      <p>
        These Terms shall be governed by the laws of the State of Qatar,
        without prejudice to any mandatory legal protections that apply.
        Disputes arising in connection with these Terms shall be subject to
        the jurisdiction of the competent courts of Qatar, unless applicable
        law requires otherwise.
      </p>
    ),
  },
//   {
//     title: "17. Contact Us",
//     content: (
//       <>
//         <p>
//           If you have questions about these Terms, please contact us:
//         </p>
//         <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-5">
//           <p className="font-semibold text-white">QUANTLOGIC SOLUTIONS LLP</p>
//           <p>Big Dealz</p>
//           <p>
//             Website:{" "}
//             <a
//               href="https://bigdealz.org"
//               className="text-sky-400 hover:text-sky-300"
//             >
//               https://bigdealz.org
//             </a>
//           </p>
//           <p>
//             Email:{" "}
//             <span className="text-sky-400">[Add your business contact email]</span>
//           </p>
//         </div>
//       </>
//     ),
//   },
];

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-300">
      <Navbar />

      <section className="relative overflow-hidden px-5 pb-16 pt-20">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-sky-500/10 blur-[130px]" />

        <div className="relative mx-auto max-w-4xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/10 px-4 py-2 text-sm text-sky-300">
            Terms & Conditions
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Terms of Service
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-400">
            Please read these terms carefully before using Big Dealz. They
            explain the rules and responsibilities that apply when you use
            our website and mobile application.
          </p>

          <p className="mt-5 text-sm text-zinc-500">
            Effective date: December 29, 2026
          </p>

          <div className="mt-12 space-y-5">
            {sections.map((section) => (
              <section
                key={section.title}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8"
              >
                <h2 className="mb-4 text-xl font-semibold text-white">
                  {section.title}
                </h2>
                <div className="space-y-3 text-sm leading-7 text-zinc-400 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
                  {section.content}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
            <p className="text-sm text-zinc-500">
              © {new Date().getFullYear()} QUANTLOGIC SOLUTIONS LLP. All rights reserved.
            </p>
            <div className="flex gap-5 text-sm">
              <Link
                href="/privacy-policy"
                className="text-zinc-400 transition hover:text-sky-400"
              >
                Privacy Policy
              </Link>
              <Link
                href="/"
                className="text-sky-400 transition hover:text-sky-300"
              >
                Back to Big Dealz →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
