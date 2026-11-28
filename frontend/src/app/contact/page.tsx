"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Mail,
  MessageCircle,
  Clock,
  ArrowUpRight,
  Send,
  Heart,
  CheckCircle2,
} from "lucide-react";

const SUPPORT_EMAIL = "bealme37@gmail.com";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "Product Enquiry",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const emailSubject = encodeURIComponent(`Belamie Contact: ${form.subject}`);

    const emailBody = encodeURIComponent(
      `Hello Belamie Team,

Name: ${form.name}
Email: ${form.email}
Phone: ${form.phone || "Not provided"}
Subject: ${form.subject}

Message:
${form.message}

Regards,
${form.name}`,
    );

    const mailtoLink = `mailto:${SUPPORT_EMAIL}?subject=${emailSubject}&body=${emailBody}`;

    window.location.href = mailtoLink;
    setSubmitted(true);
  };

  return (
    <main className="min-h-screen bg-[#fffaf8] text-[#392b2b]">
      {/* HERO */}
      <section className="relative overflow-hidden bg-[#f9e9e7] px-5 py-20 md:py-28">
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/30 blur-3xl" />
        <div className="absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-[#eebfc1]/30 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">
          <p className="mb-5 text-xs font-medium uppercase tracking-[0.35em] text-[#9b626b]">
            We are here for you
          </p>

          <h1 className="font-serif text-5xl font-normal tracking-tight sm:text-6xl md:text-7xl">
            Let&apos;s Talk,
            <span className="block italic text-[#a65e70]">Beautiful.</span>
          </h1>

          <p className="mx-auto mt-7 max-w-xl text-sm leading-7 text-[#786363] md:text-base">
            Have a question about our products, sizing, orders or anything else?
            We would love to hear from you. Your comfort is always our priority.
          </p>

          <div className="mt-9 flex items-center justify-center gap-2 text-sm text-[#95616b]">
            <Heart size={15} fill="currentColor" />
            <span>Make your every wear a skin care.</span>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section className="px-5 py-16 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          {/* LEFT INFORMATION */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a66b76]">
              Get in touch
            </p>

            <h2 className="mt-4 font-serif text-4xl leading-tight md:text-5xl">
              We&apos;re just a
              <span className="italic text-[#a65e70]"> message away.</span>
            </h2>

            <p className="mt-6 max-w-md text-sm leading-7 text-[#806e6b]">
              Whether you need help choosing the right fit or have questions
              about your order, our team is happy to help.
            </p>

            {/* EMAIL CARD */}
            <div className="mt-10 space-y-5">
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="group flex items-start gap-5 rounded-2xl border border-[#f0dfdc] bg-white p-5 transition hover:border-[#dba9ad] hover:shadow-sm"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f9e9e7] text-[#a65e70]">
                  <Mail size={21} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">Email Us</p>
                  <p className="mt-2 break-all text-sm text-[#8b7270]">
                    {SUPPORT_EMAIL}
                  </p>
                  <p className="mt-2 text-xs text-[#a65e70]">
                    Send us an email
                  </p>
                </div>

                <ArrowUpRight
                  size={19}
                  className="text-[#a65e70] transition group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </a>

              <div className="flex items-start gap-5 rounded-2xl border border-[#f0dfdc] bg-white p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f9e9e7] text-[#a65e70]">
                  <Clock size={21} />
                </div>

                <div>
                  <p className="text-sm font-semibold">Support Hours</p>
                  <p className="mt-2 text-sm text-[#8b7270]">
                    Monday – Saturday
                  </p>
                  <p className="mt-1 text-sm text-[#8b7270]">
                    10:00 AM – 6:00 PM
                  </p>
                  <p className="mt-2 text-xs text-[#a65e70]">
                    We aim to respond within 24–48 hours.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-5 rounded-2xl border border-[#f0dfdc] bg-white p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f9e9e7] text-[#a65e70]">
                  <MessageCircle size={21} />
                </div>

                <div>
                  <p className="text-sm font-semibold">How can we help?</p>
                  <p className="mt-2 text-sm leading-6 text-[#8b7270]">
                    Product enquiries, size and fit guidance, order assistance
                    and general questions.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* CONTACT FORM */}
          <div className="rounded-3xl border border-[#f0e1de] bg-white p-6 shadow-[0_10px_50px_rgba(100,50,50,0.04)] sm:p-9">
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#a66b76]">
                Contact form
              </p>
              <h2 className="mt-3 font-serif text-3xl">Send us a message</h2>
              <p className="mt-2 text-sm text-[#8b7774]">
                Fill in the details below and we&apos;ll be happy to help.
              </p>
            </div>

            {submitted && (
              <div className="mb-6 flex items-start gap-3 rounded-xl bg-[#edf7ef] p-4 text-sm text-[#376b43]">
                <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                <p>
                  Your email app should open with your message. Please send the
                  email to complete your enquiry.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className="w-full rounded-xl border border-[#eadbd8] bg-[#fffdfc] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#b8a5a1] focus:border-[#b77b83]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    className="w-full rounded-xl border border-[#eadbd8] bg-[#fffdfc] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#b8a5a1] focus:border-[#b77b83]"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    className="w-full rounded-xl border border-[#eadbd8] bg-[#fffdfc] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#b8a5a1] focus:border-[#b77b83]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium">
                    Subject *
                  </label>
                  <select
                    name="subject"
                    required
                    value={form.subject}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-[#eadbd8] bg-[#fffdfc] px-4 py-3.5 text-sm outline-none focus:border-[#b77b83]"
                  >
                    <option>Product Enquiry</option>
                    <option>Order Related</option>
                    <option>Size & Fit Assistance</option>
                    <option>Return & Exchange</option>
                    <option>Shipping Enquiry</option>
                    <option>Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-medium">
                  Your Message *
                </label>
                <textarea
                  name="message"
                  required
                  rows={6}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell us how we can help you..."
                  className="w-full resize-none rounded-xl border border-[#eadbd8] bg-[#fffdfc] px-4 py-3.5 text-sm outline-none transition placeholder:text-[#b8a5a1] focus:border-[#b77b83]"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-3 rounded-full bg-[#71394b] px-6 py-4 text-sm font-medium text-white transition hover:bg-[#54283a]"
              >
                Send Message
                <Send size={16} />
              </button>

              <p className="text-center text-xs leading-5 text-[#a18e89]">
                By submitting this form, you agree to be contacted regarding
                your enquiry.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* BOTTOM BANNER */}
      <section className="bg-[#f9e9e7] px-5 py-16 text-center">
        <div className="mx-auto max-w-2xl">
          <Heart
            size={25}
            fill="currentColor"
            className="mx-auto text-[#a65e70]"
          />

          <h2 className="mt-5 font-serif text-3xl sm:text-4xl">
            Your comfort matters to us.
          </h2>

          <p className="mt-4 text-sm leading-7 text-[#806e6b]">
            Because feeling good starts with what you wear. Discover everyday
            comfort with Belamie.
          </p>

          <Link
            href="/shop"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#71394b] px-8 py-3.5 text-sm text-white transition hover:bg-[#54283a]"
          >
            Explore Collection
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
    </main>
  );
}
