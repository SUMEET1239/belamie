import Link from "next/link";
import { Mail, ArrowUpRight } from "lucide-react";

const groups = [
  {
    title: "EXPLORE",
    links: [
      ["Shop All", "/shop"],
      ["Our Story", "/about"],
      ["Contact Us", "/contact"],
      ["FAQs", "/faqs"],
    ],
  },
  {
    title: "LEGAL",
    links: [
      ["Privacy Policy", "/privacy-policy"],
      ["Terms & Conditions", "/terms-conditions"],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-[#68464b] text-[#fff8f5]">
      <div className="container-width grid gap-8 py-9 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr] lg:gap-12 lg:py-10">
        {/* Brand Section */}
        <div>
          <Link href="/" className="inline-flex items-center">
            <span
              className="text-[34px] leading-none tracking-wide"
              style={{
                fontFamily: "Remachine, cursive",
                color: "#ffc6c6",
              }}
            >
              Belamie
            </span>
          </Link>

          <p className="mt-3 max-w-xs text-[13px] leading-6 text-[#f3dfdc]/80">
            More than just innerwear. Experience everyday comfort, confidence
            and care with thoughtfully designed bamboo fabric.
          </p>

          <p className="mt-2 text-xs italic text-[#f0c6c7]">
            Make your every wear a skin care.
          </p>

          {/* Social Links */}
          <div className="mt-4 flex gap-2.5">
            <a
              href="https://www.instagram.com/"
              aria-label="Instagram"
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-[#f3dfdc]/30 p-2 transition hover:bg-[#f3dfdc] hover:text-[#68464b]"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
              </svg>
            </a>

            <a
              href="https://www.facebook.com/"
              aria-label="Facebook"
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-[#f3dfdc]/30 p-2 transition hover:bg-[#f3dfdc] hover:text-[#68464b]"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.5 1.6-1.5h1.7V3.2c-.3 0-1.3-.2-2.5-.2-2.5 0-4.2 1.5-4.2 4.3v2.3H7.3v3.2h2.8V21h3.4Z" />
              </svg>
            </a>

            <a
              href="mailto:bealme37@gmail.com"
              aria-label="Email Belamie"
              className="rounded-full border border-[#f3dfdc]/30 p-2 transition hover:bg-[#f3dfdc] hover:text-[#68464b]"
            >
              <Mail size={15} />
            </a>
          </div>
        </div>

        {/* Footer Links */}
        {groups.map((group) => (
          <div key={group.title}>
            <h3 className="text-[10px] font-semibold tracking-[0.18em] text-[#f0c6c7]">
              {group.title}
            </h3>

            <ul className="mt-4 space-y-3">
              {group.links.map(([label, href]) => (
                <li key={label}>
                  <Link
                    href={href}
                    className="group inline-flex items-center gap-1.5 text-[13px] text-[#f3dfdc]/75 transition hover:text-white"
                  >
                    {label}
                    <ArrowUpRight
                      size={12}
                      className="opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#f3dfdc]/20">
        <div className="container-width flex flex-col gap-2 py-3 text-[10px] text-[#f3dfdc]/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Belamie. All rights reserved.</p>
          <p>Thoughtfully designed. Made for everyday comfort.</p>
        </div>
      </div>
    </footer>
  );
}
