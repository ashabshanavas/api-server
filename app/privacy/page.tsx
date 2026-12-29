
import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "../components/header";

export const metadata: Metadata = {
  title: "Privacy Policy | Big Dealz",
  description:
    "Learn how Big Dealz collects, uses, and protects your personal information.",
};

const sections = [
  {
    title: "1. Introduction",
    content: (
      <>
        <p>
          Welcome to Big Dealz, operated by QUANTLOGIC SOLUTIONS LLP ("Big Dealz",
          "we", "our", or "us"). We provide a shopping platform that helps
          users discover offers, browse retailer flyers, compare prices, create
          shopping lists, and receive price-related alerts.
        </p>
        <p>
          This Privacy Policy explains how we collect, use, store, and share
          information when you visit our website or use the Big Dealz mobile
          application and related services.
        </p>
        <p>
          By using Big Dealz, you acknowledge the practices described in this
          Privacy Policy.
        </p>
      </>
    ),
  },
  {
    title: "2. Information We Collect",
    content: (
      <>
        <p>Depending on how you use Big Dealz, we may collect the following categories of information:</p>
        <h3 className="font-semibold text-white mt-5 mb-2">A. Information you provide</h3>
        <ul>
          <li>Information you submit through forms on our website.</li>
          <li>Brand or business name and contact person's name.</li>
          <li>Business email address and phone number.</li>
          <li>Number of business outlets and additional information you choose to provide.</li>
          <li>Messages, feedback, or support requests you send us.</li>
        </ul>

        <h3 className="font-semibold text-white mt-5 mb-2">B. Shopping and app information</h3>
        <p>
          When you use app features, information associated with those features
          may be processed. This can include shopping lists, product searches,
          selected offers, saved preferences, and price-alert settings.
        </p>

        <h3 className="font-semibold text-white mt-5 mb-2">C. Location information</h3>
        <p>
          If you enable location permissions or use location-based features,
          such as nearby stores or offers within a selected radius, your device
          may provide location information to support that functionality.
          You can manage location permissions through your device settings.
        </p>

        <h3 className="font-semibold text-white mt-5 mb-2">D. Technical information</h3>
        <p>
          We or our service providers may process technical information needed
          to operate and maintain the service, such as device type, operating
          system, app version, IP address, and diagnostic or error information.
          The information collected depends on the features and services in use.
        </p>
      </>
    ),
  },
  {
    title: "3. How We Use Your Information",
    content: (
      <>
        <p>We may use information for purposes including:</p>
        <ul>
          <li>Providing and operating Big Dealz services and features.</li>
          <li>Displaying retailer flyers, products, prices, and offers.</li>
          <li>Supporting shopping lists, product searches, and price alerts.</li>
          <li>Responding to enquiries and providing customer support.</li>
          <li>Reviewing and responding to brand registration requests.</li>
          <li>Maintaining, troubleshooting, and improving our platform.</li>
          <li>Detecting misuse, fraud, security issues, or technical problems.</li>
          <li>Meeting applicable legal and regulatory requirements.</li>
        </ul>
      </>
    ),
  },
  {
    title: "4. Brand Registration Forms",
    content: (
      <>
        <p>
          If you submit a brand registration request through our website, we
          collect the details you enter, such as your brand name, contact name,
          email address, phone number, outlet count, and any additional notes.
        </p>
        <p>
          These details are used to review your request and contact you about
          potential listing or business-related arrangements. Form submissions
          are sent to designated Big Dealz notification email addresses through
          our email service provider.
        </p>
        <p>
          Please do not submit passwords, payment card details, or other
          sensitive personal information through the registration form.
        </p>
      </>
    ),
  },
  {
    title: "5. Sharing of Information",
    content: (
      <>
        <p>
          We do not sell your personal information. We may share information
          only where reasonably necessary for the purposes described in this
          policy, including:
        </p>
        <ul>
          <li>
            <strong className="text-white">Service providers:</strong> Providers
            that help us operate our website, database, hosting, or email
            communications.
          </li>
          <li>
            <strong className="text-white">Legal requirements:</strong> Where
            disclosure is required by applicable law, regulation, legal
            process, or a valid request from an authorised authority.
          </li>
          <li>
            <strong className="text-white">Protection:</strong> Where necessary
            to protect the rights, safety, property, or security of Big Dealz,
            our users, or others.
          </li>
          <li>
            <strong className="text-white">Business changes:</strong> In
            connection with a merger, restructuring, acquisition, or transfer
            of business, subject to appropriate safeguards.
          </li>
        </ul>
        <p>
          We may also use aggregated or de-identified information for analysis
          and service improvement where it does not identify an individual.
        </p>
      </>
    ),
  },
  {
    title: "6. Third-Party Services and Retailer Information",
    content: (
      <>
        <p>
          Big Dealz may rely on third-party service providers to support its
          operations. These providers may process information on our behalf
          according to their respective terms and privacy practices.
        </p>
        <p>
          Our platform may display retailer names, flyers, product information,
          and promotional offers. Retailers and other third parties may operate
          their own websites and services. If you follow an external link or
          interact with a third-party service, that service's privacy policy
          will apply to its handling of your information.
        </p>
        <p>
          We encourage you to review the privacy policies of third-party
          services you use.
        </p>
      </>
    ),
  },
  {
    title: "7. Data Storage and Security",
    content: (
      <>
        <p>
          We take reasonable measures designed to protect information against
          unauthorised access, alteration, disclosure, or destruction.
          Information may be processed or stored using third-party
          infrastructure providers.
        </p>
        <p>
          However, no website, application, or electronic transmission can be
          guaranteed to be completely secure. We cannot guarantee absolute
          security of information transmitted to or stored by our services.
        </p>
      </>
    ),
  },
  {
    title: "8. Data Retention",
    content: (
      <p>
        We retain information for as long as reasonably necessary to provide
        our services, respond to requests, maintain business records, resolve
        disputes, enforce agreements, and meet applicable legal obligations.
        Retention periods may vary depending on the type of information and
        the reason it was collected.
      </p>
    ),
  },
  {
    title: "9. Your Privacy Rights",
    content: (
      <>
        <p>
          Depending on applicable law, you may have rights to request access
          to, correction of, or deletion of personal information we hold about
          you. You may also have the right to object to or request restrictions
          on certain processing.
        </p>
        <p>
          You can also manage device permissions, including location access,
          through your device settings.
        </p>
        <p>
          To make a privacy-related request, contact us using the details in
          the Contact Us section. We may need to verify your identity before
          responding.
        </p>
      </>
    ),
  },
  {
    title: "10. Children's Privacy",
    content: (
      <p>
        Big Dealz is not intended to knowingly collect personal information
        from children in circumstances where parental consent is required.
        If you believe a child has provided personal information to us without
        the required consent, please contact us so that we can review the
        matter and take appropriate action.
      </p>
    ),
  },
  {
    title: "11. International Data Processing",
    content: (
      <p>
        Depending on the infrastructure and service providers used to operate
        Big Dealz, your information may be processed or stored in countries
        outside the country in which you reside. Where required, we take
        appropriate steps to ensure that such processing is subject to
        applicable data protection requirements.
      </p>
    ),
  },
  {
    title: "12. Changes to This Privacy Policy",
    content: (
      <p>
        We may update this Privacy Policy from time to time to reflect changes
        in our services, business practices, or legal requirements. When we
        make changes, we will update the effective date shown on this page.
        We encourage you to review this page periodically.
      </p>
    ),
  },
  {
    title: "13. Contact Us",
    content: (
      <>
        <p>
          If you have questions, concerns, or requests relating to this
          Privacy Policy or the handling of your personal information, please
          contact:
        </p>
        <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.04] p-5">
          <p className="font-semibold text-white">QUANTLOGIC SOLUTIONS LLP</p>
          <p>Big Dealz</p>
          <p>
            Website:{" "}
            <a
              href="https://bigdealz.org"
              className="text-sky-400 hover:text-sky-300"
            >
              https://bigdealz.org
            </a>
          </p>
          {/* <p>
            Privacy email:{" "}
            <span className="text-sky-400">[Add your privacy contact email]</span>
          </p> */}
        </div>
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-300">
      <Navbar />

      <section className="relative overflow-hidden px-5 pb-16 pt-20">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-sky-500/10 blur-[130px]" />

        <div className="relative mx-auto max-w-4xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-400/20 bg-sky-400/10 px-4 py-2 text-sm text-sky-300">
            Your privacy matters
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Privacy Policy
          </h1>

          <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-400">
            We believe shopping should be simple, transparent, and secure.
            This page explains how Big Dealz handles your information when
            you use our website and mobile application.
          </p>

          <p className="mt-5 text-sm text-zinc-500">
            Effective date: December 29, 2026
          </p>

          <div className="mt-12 space-y-5">
            {sections.map((section, index) => (
              <section
                key={section.title}
                className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 sm:p-8"
              >
                <h2 className="mb-4 text-xl font-semibold text-white">
                  {section.title}
                </h2>
                <div className="space-y-3 text-sm leading-7 text-zinc-400 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2 [&_strong]:font-semibold">
                  {section.content}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row">
            <p className="text-sm text-zinc-500">
              © {new Date().getFullYear()} QUANTLOGIC SOLUTIONS LLP. All rights reserved.
            </p>
            <Link
              href="/"
              className="text-sm font-medium text-sky-400 transition hover:text-sky-300"
            >
              Back to Big Dealz →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
