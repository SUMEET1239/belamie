import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

const sections = [
  {
    title: "1. About Belamie",
    content: [
      "Belamie is a women's intimate wear brand offering thoughtfully designed essentials made for everyday comfort and care.",
      "By accessing or using our website, you agree to these Terms & Conditions.",
    ],
  },
  {
    title: "2. Website Usage",
    content: [
      "You agree to provide accurate information while using our website.",
      "You must not misuse our website, attempt unauthorized access or engage in activities that may affect its functionality.",
      "All website content, images, designs, logos and text belong to Belamie unless otherwise stated.",
    ],
  },
  {
    title: "3. Products & Descriptions",
    content: [
      "We make every effort to display accurate product descriptions, images, colours, sizes and prices.",
      "Slight variations may occur due to screen settings, lighting and photography.",
      "Product availability may change without prior notice.",
    ],
  },
  {
    title: "4. Pricing & Payments",
    content: [
      "All prices are displayed in Indian Rupees (INR).",
      "Prices and promotional offers may change without prior notice.",
      "Orders can be paid through the available online payment methods or Cash on Delivery, where applicable.",
      "Orders are subject to successful payment verification.",
    ],
  },
  {
    title: "5. Orders & Cancellations",
    content: [
      "Placing an order does not automatically guarantee acceptance. Orders may be cancelled in cases of stock unavailability, pricing errors, incorrect information or suspected fraudulent activity.",
      "Please contact our customer support team as soon as possible for cancellation requests.",
    ],
  },
  {
    title: "6. Shipping & Delivery",
    content: [
      "Delivery timelines are estimates and may vary depending on your location, courier services and unforeseen circumstances.",
      "We will make reasonable efforts to ensure timely delivery. Delays caused by external logistics providers or circumstances beyond our reasonable control may occur.",
    ],
  },
  {
    title: "7. Returns & Refunds",
    content: [
      "Returns, exchanges and refunds are governed by our Return & Refund Policy.",
      "Due to the intimate nature of our products, certain hygiene-related restrictions may apply.",
      "Please review the applicable return and refund policy before placing an order.",
    ],
  },
  {
    title: "8. Intellectual Property",
    content: [
      "All trademarks, logos, product images, graphics, website content and designs are the property of Belamie or their respective owners.",
      "Unauthorized reproduction, distribution or commercial use is prohibited.",
    ],
  },
  {
    title: "9. Limitation of Liability",
    content: [
      "Belamie shall not be liable for indirect or consequential losses arising from the use of our website or products, to the extent permitted by applicable law.",
      "Nothing in these terms excludes liability that cannot legally be excluded.",
    ],
  },
  {
    title: "10. Changes to Terms",
    content: [
      "We may update these Terms & Conditions from time to time. Updated terms will be published on this page with a revised date.",
    ],
  },
  {
    title: "11. Governing Law",
    content: [
      "These terms shall be governed by the laws of India. Any disputes shall be subject to the jurisdiction of competent courts in India.",
    ],
  },
];

export default function TermsAndConditionsPage() {
  return (
    <main className="min-h-screen bg-[#fffaf8]">
      {/* Header */}
      <section className="bg-[#f8e9e6] px-5 py-14 text-center sm:py-20">
        <div className="mx-auto max-w-3xl">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#68464b]">
            <FileText size={23} />
          </div>

          <p className="mb-3 text-[10px] font-semibold tracking-[0.25em] text-[#98777a]">
            PLEASE READ CAREFULLY
          </p>

          <h1 className="text-3xl font-medium tracking-tight text-[#68464b] sm:text-5xl">
            Terms & Conditions
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#806d68]">
            A few important things to know before shopping with Belamie.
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
            Welcome to Belamie. These Terms & Conditions govern your access to
            and use of our website, products and services. By using our website,
            you agree to these terms.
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
              If you have any questions about these Terms & Conditions, please
              get in touch with us.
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
