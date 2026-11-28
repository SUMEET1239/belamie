"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ArrowRight } from "lucide-react";

const faqCategories = [
  {
    title: "Products",
    questions: [
      {
        question: "What makes Belamie products special?",
        answer:
          "Belamie focuses on everyday comfort with ultra-soft, breathable bamboo pulp fabric designed to feel gentle against your skin.",
      },
      {
        question: "What products are available at Belamie?",
        answer:
          "Our collection includes T-shirt bras, hipster panties, period panties, women's boxers and sleepwear.",
      },
      {
        question: "Are Belamie products suitable for sensitive skin?",
        answer:
          "Our products are designed with skin comfort in mind. Individual skin experiences may vary, so please check the product details before purchasing.",
      },
    ],
  },
  {
    title: "Size & Fit",
    questions: [
      {
        question: "How do I find my correct size?",
        answer:
          "Visit our Size Guide page and compare your waist measurement with the size chart. For bra sizing, refer to the specific product details.",
      },
      {
        question: "What if I am between two sizes?",
        answer:
          "Check the product-specific size information and fit details. If you are unsure, contact our support team before placing your order.",
      },
      {
        question: "Where can I find the size chart?",
        answer:
          "You can find our measurement chart on the Size Guide page. It includes waist measurements from S to 3XL.",
      },
    ],
  },
  {
    title: "Orders & Payments",
    questions: [
      {
        question: "How can I place an order?",
        answer:
          "Browse our collection, select your preferred product, size and colour, add it to your cart and follow the checkout process.",
      },
      {
        question: "Which payment options are available?",
        answer:
          "Available payment options are displayed during checkout. Please check the payment section before confirming your order.",
      },
      {
        question: "Can I change or cancel my order?",
        answer:
          "Please contact our support team as soon as possible with your order details. Changes or cancellations depend on the order's processing status.",
      },
    ],
  },
  {
    title: "Shipping & Delivery",
    questions: [
      {
        question: "How can I track my order?",
        answer:
          "Once tracking information is available, you can use the order details or tracking link shared with you to follow your shipment.",
      },
      {
        question: "How long does delivery take?",
        answer:
          "Estimated delivery timelines may vary depending on your location. Please refer to the shipping information shown during checkout.",
      },
      {
        question: "What if my order is delayed?",
        answer:
          "If your order has not arrived within the estimated delivery window, contact our support team with your order details.",
      },
    ],
  },
  {
    title: "Returns & Product Care",
    questions: [
      {
        question: "Can I return or exchange an item?",
        answer:
          "Please refer to our Returns & Refund Policy for the applicable conditions, especially for intimate apparel and hygiene-related products.",
      },
      {
        question: "How should I care for my Belamie products?",
        answer:
          "Always follow the care instructions mentioned on the individual product label or product page to help maintain the fabric.",
      },
      {
        question: "What should I do if I receive a damaged product?",
        answer:
          "Please contact us with your order details and clear photographs of the issue so our team can assist you.",
      },
    ],
  },
];

export default function FAQsPage() {
  const [activeCategory, setActiveCategory] = useState("Products");
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);

  const selectedCategory = faqCategories.find(
    (category) => category.title === activeCategory,
  );

  return (
    <main className="min-h-screen bg-[#fffaf8] text-[#392b2b]">
      {/* Hero */}
      <section className="bg-[#f9e9e7] px-5 py-20 text-center md:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a65e70]">
          Here to make things easy
        </p>

        <h1 className="mt-5 font-serif text-5xl md:text-7xl">
          Frequently Asked
          <span className="block italic text-[#a65e70]">Questions</span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[#806e6b]">
          Find answers to common questions about Belamie products, sizing,
          orders, shipping and more.
        </p>
      </section>

      {/* FAQs */}
      <section className="px-5 py-16 md:py-24">
        <div className="mx-auto max-w-5xl">
          {/* Categories */}
          <div className="mb-10 flex flex-wrap justify-center gap-3">
            {faqCategories.map((category) => (
              <button
                key={category.title}
                type="button"
                onClick={() => {
                  setActiveCategory(category.title);
                  setOpenQuestion(null);
                }}
                className={`rounded-full border px-5 py-3 text-xs transition sm:text-sm ${
                  activeCategory === category.title
                    ? "border-[#71394b] bg-[#71394b] text-white"
                    : "border-[#eadbd8] bg-white text-[#806e6b] hover:border-[#b77b83]"
                }`}
              >
                {category.title}
              </button>
            ))}
          </div>

          {/* Questions */}
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-6 font-serif text-3xl">
              {selectedCategory?.title}
            </h2>

            <div className="space-y-4">
              {selectedCategory?.questions.map((item, index) => {
                const id = `${activeCategory}-${index}`;
                const isOpen = openQuestion === id;

                return (
                  <div
                    key={id}
                    className="overflow-hidden rounded-2xl border border-[#eedbd8] bg-white"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenQuestion(isOpen ? null : id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left sm:px-7"
                    >
                      <span className="text-sm font-medium leading-6 sm:text-base">
                        {item.question}
                      </span>

                      <ChevronDown
                        size={19}
                        className={`shrink-0 text-[#a65e70] transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="border-t border-[#f2e5e2] px-5 py-5 sm:px-7">
                        <p className="text-sm leading-7 text-[#806e6b]">
                          {item.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="bg-[#f9e9e7] px-5 py-16 text-center">
        <h2 className="font-serif text-3xl md:text-4xl">
          Didn&apos;t find your answer?
        </h2>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#806e6b]">
          No worries. Our team is always happy to help with your questions and
          concerns.
        </p>

        <Link
          href="/contact"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#71394b] px-8 py-4 text-sm text-white transition hover:bg-[#54283a]"
        >
          Get in Touch
          <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  );
}
