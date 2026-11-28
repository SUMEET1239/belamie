import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

const sections = [
  {
    title: "1. Information We Collect",
    content: [
      "When you visit our website or place an order, we may collect information such as:",
      "Personal details including your name, email address and phone number.",
      "Billing and shipping address.",
      "Order details and purchase history.",
      "Information shared through contact forms and customer support.",
      "Technical information such as browser type, IP address and website usage data.",
    ],
  },
  {
    title: "2. How We Use Your Information",
    content: [
      "We use your information to process and deliver orders, provide customer support, send order confirmations and delivery updates, improve our website and services, prevent fraudulent activities and comply with applicable laws.",
    ],
  },
  {
    title: "3. Payment Information",
    content: [
      "Online payments are processed through third-party payment gateways. We do not intentionally store complete payment card details on our own servers. Payment processing is subject to the payment provider's security and privacy policies.",
    ],
  },
  {
    title: "4. Sharing of Information",
    content: [
      "We may share necessary information with trusted payment gateway providers, shipping partners, website hosting providers and other service providers to operate our business.",
      "We do not sell your personal information to third parties.",
    ],
  },
  {
    title: "5. Cookies & Tracking",
    content: [
      "Our website may use cookies and similar technologies to improve your browsing experience, remember preferences and understand website usage. You can manage cookies through your browser settings.",
    ],
  },
  {
    title: "6. Data Security",
    content: [
      "We take reasonable technical and organizational measures to protect your personal information against unauthorized access, misuse, alteration or disclosure. However, no online system can guarantee absolute security.",
    ],
  },
  {
    title: "7. Data Retention",
    content: [
      "We retain personal information only for as long as reasonably necessary for order processing, customer support, legal compliance and legitimate business purposes.",
    ],
  },
  {
    title: "8. Your Privacy Rights",
    content: [
      "Subject to applicable law, you may request access to, correction of or deletion of your personal information. You may also contact us regarding marketing communications or privacy-related concerns.",
    ],
  },
  {
    title: "9. Third-Party Services",
    content: [
      "Our website may contain links or integrations with third-party services. Their privacy practices are governed by their own policies. We are not responsible for their independent privacy practices.",
    ],
  },
  {
    title: "10. Children's Privacy",
    content: [
      "Our website is intended for adult customers. We do not knowingly collect personal information from children in violation of applicable law.",
    ],
  },
  {
    title: "11. Changes to This Policy",
    content: [
      "We may update this Privacy Policy periodically. Any changes will be published on this page with an updated revision date.",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-[#fffaf8]">
      {/* Header */}
      <section className="bg-[#f8e9e6] px-5 py-14 text-center sm:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#68464b]">
            <ShieldCheck size={23} />
          </div>

          <p className="mb-3 text-[10px] font-semibold tracking-[0.25em] text-[#98777a]">
            YOUR PRIVACY MATTERS
          </p>

          <h1 className="text-3xl font-medium tracking-tight text-[#68464b] sm:text-5xl">
            Privacy Policy
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#806d68]">
            Your trust means everything to us. Learn how Belamie collects, uses
            and protects your personal information.
          </p>

          <p className="mt-5 text-xs text-[#98777a]">
            Last Updated: November 28, 2026
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="container-width px-5 py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <p className="mb-10 text-sm leading-8 text-[#806d68]">
            At Belamie, we believe that personal care also means respecting your
            privacy. This policy explains how we handle your information when
            you visit our website or make a purchase.
          </p>

          <div className="space-y-9">
            {sections.map((section) => (
              <div key={section.title}>
                <h2 className="mb-3 text-lg font-medium text-[#68464b]">
                  {section.title}
                </h2>

                <div className="space-y-2">
                  {section.content.map((item, index) => (
                    <p key={index} className="text-sm leading-7 text-[#806d68]">
                      {item}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Contact */}
          <div className="mt-12 rounded-2xl bg-[#f8e9e6] p-6 sm:p-8">
            <h2 className="text-xl font-medium text-[#68464b]">
              12. Contact Us
            </h2>

            <p className="mt-3 text-sm leading-7 text-[#806d68]">
              Have questions or concerns about your privacy? We are always happy
              to help.
            </p>

            <a
              href="mailto:bealme37@gmail.com"
              className="mt-3 inline-block text-sm font-medium text-[#68464b] underline underline-offset-4"
            >
              bealme37@gmail.com
            </a>
          </div>

          <Link
            href="/"
            className="mt-10 inline-flex items-center gap-2 text-sm text-[#68464b] transition hover:text-[#b17c80]"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}
