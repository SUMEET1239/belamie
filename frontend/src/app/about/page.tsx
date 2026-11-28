import type { Metadata } from "next";
import Link from "next/link";
import { Leaf, Heart, Sparkles, Wind, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us | Belamie",
  description:
    "Discover Belamie – everyday intimate wear inspired by the softness and comfort of bamboo-based fabric.",
};

const values = [
  {
    icon: Heart,
    title: "Everyday Comfort",
    description:
      "Thoughtfully designed essentials that feel soft and gentle against your skin throughout the day.",
  },
  {
    icon: Leaf,
    title: "Inspired by Nature",
    description:
      "Bamboo-based fabric brings a naturally soft feel to your everyday intimate wear.",
  },
  {
    icon: Wind,
    title: "Breathable Feel",
    description:
      "Designed with comfort and breathability in mind, so you can feel at ease every day.",
  },
  {
    icon: Sparkles,
    title: "Care in Every Detail",
    description:
      "From fabric selection to the final fit, we believe every little detail matters.",
  },
];

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-[#fffdfb] text-[#302724]">
      {/* Hero Section */}
      <section className="relative bg-[#f8e9e9]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 md:grid-cols-2 md:py-24">
          <div className="max-w-xl">
            <p className="mb-5 text-xs font-semibold tracking-[0.28em] text-[#a65d67]">
              THE STORY OF BELAMIE
            </p>

            <h1 className="serif text-5xl leading-[1.15] tracking-tight sm:text-6xl lg:text-7xl">
              More than just essentials.
              <span className="mt-2 block text-[#a65d67]">
                Wearable skin care.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-sm leading-8 text-[#6e5b56] sm:text-base">
              We believe what you wear closest to your skin should feel just as
              thoughtful as the care you give it.
            </p>

            <Link
              href="/shop"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#68464b] px-7 py-4 text-xs font-medium tracking-wider text-white transition hover:bg-[#4e3439]"
            >
              DISCOVER BELAMIE
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="relative">
            <div className="absolute -right-5 -top-5 h-40 w-40 rounded-full bg-[#eacccc] blur-2xl" />

            <img
              src="/certificate.png"
              alt="Soft neutral fabric and everyday essentials"
              className="relative h-[380px] w-full rounded-[180px_180px_12px_12px] object-cover shadow-xl sm:h-[500px]"
            />

            <div className="absolute -bottom-5 -left-4 rounded-2xl bg-white px-6 py-5 shadow-lg sm:left-5">
              <p className="serif text-2xl text-[#a65d67]">
                Feel the difference.
              </p>
              <p className="mt-1 text-[10px] tracking-widest text-[#806d66]">
                COMFORT IN EVERY LAYER
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="mx-auto max-w-5xl px-5 py-20 text-center sm:px-8 sm:py-28">
        <p className="text-xs font-semibold tracking-[0.25em] text-[#a65d67]">
          HOW IT BEGAN
        </p>

        <h2 className="serif mt-5 text-4xl leading-tight sm:text-5xl">
          A simple idea. A thoughtful beginning.
        </h2>

        <div className="mx-auto mt-8 max-w-3xl space-y-6 text-sm leading-8 text-[#75645e] sm:text-base">
          <p>
            Belamie was born from a simple yet meaningful idea: What if your
            undergarments could do more than just provide coverage? What if they
            could care for your skin while keeping you comfortable throughout
            the day?
          </p>

          <p>
            Inspired by the remarkable properties of bamboo fabric, we set out
            to redefine everyday intimate wear and transform the way people
            think about their essentials.
          </p>

          <p>
            At Belamie, we believe undergarments should be more than everyday
            necessities. They should be an extension of your self-care routine —
            bringing together softness, comfort and confidence in every layer.
          </p>
        </div>

        <div className="mx-auto mt-12 h-px w-24 bg-[#d9b4b4]" />
      </section>

      {/* Bamboo Difference */}
      <section className="bg-[#f8f1ed]">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 md:py-24">
          <div className="order-2 md:order-1">
            <img
              src="https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=1000&q=85"
              alt="Natural green bamboo leaves"
              className="h-[340px] w-full rounded-2xl object-cover sm:h-[450px]"
            />
          </div>

          <div className="order-1 md:order-2">
            <p className="text-xs font-semibold tracking-[0.25em] text-[#a65d67]">
              THE BAMBOO DIFFERENCE
            </p>

            <h2 className="serif mt-5 text-4xl leading-tight sm:text-5xl">
              Nature-inspired comfort for your skin.
            </h2>

            <p className="mt-7 text-sm leading-8 text-[#75645e] sm:text-base">
              We believe the fabric you choose matters. That's why Belamie is
              inspired by bamboo-based fabric — valued for its soft feel,
              lightweight comfort and breathable nature.
            </p>

            <p className="mt-5 text-sm leading-8 text-[#75645e] sm:text-base">
              Our goal is simple: make your everyday essentials feel gentle,
              comfortable and thoughtfully made.
            </p>

            <Link
              href="/shop"
              className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#a65d67] transition hover:gap-4"
            >
              EXPLORE OUR COLLECTION
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Brand Values */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#a65d67]">
            WHAT WE BELIEVE IN
          </p>

          <h2 className="serif mt-5 text-4xl sm:text-5xl">
            Comfort is our kind of luxury.
          </h2>

          <p className="mt-5 text-sm leading-7 text-[#75645e]">
            Every detail reflects our belief that everyday comfort should never
            be compromised.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => {
            const Icon = value.icon;

            return (
              <div
                key={value.title}
                className="rounded-2xl border border-[#eee0dc] bg-white p-7 text-center transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#f8e9e9] text-[#a65d67]">
                  <Icon size={25} strokeWidth={1.5} />
                </div>

                <h3 className="serif mt-6 text-2xl">{value.title}</h3>

                <p className="mt-4 text-sm leading-7 text-[#806d66]">
                  {value.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Our Promise */}
      <section className="bg-[#68464b] px-5 py-20 text-center text-white sm:px-8 sm:py-28">
        <p className="text-xs font-medium tracking-[0.3em] text-[#f0c6c7]">
          OUR PROMISE
        </p>

        <h2 className="serif mx-auto mt-6 max-w-3xl text-4xl leading-tight sm:text-6xl">
          Because your skin deserves comfort, not compromise.
        </h2>

        <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-white/75 sm:text-base">
          To make everyday intimate wear feel softer, more thoughtful and more
          comfortable — one wear at a time.
        </p>

        <div className="mx-auto mt-10 h-px w-20 bg-[#e8bfc0]" />

        <p className="serif mt-8 text-3xl italic text-[#f0c6c7] sm:text-4xl">
          Make your every wear a skin care.
        </p>

        <Link
          href="/shop"
          className="mt-10 inline-flex items-center gap-3 rounded-full px-8 py-4 text-xs font-semibold tracking-wider text-black duration-300 hover:bg-[#684149] hover:text-white"
        >
          SHOP BELAMIE
          <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  );
}
