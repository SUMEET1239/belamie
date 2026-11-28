import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Leaf,
  Heart,
  Droplets,
  ShieldCheck,
  Sparkles,
  Wind,
  Thermometer,
  RefreshCw,
} from "lucide-react";

import HeroSlider from "@/components/home/HeroSlider";
import { getProducts, type ApiProduct } from "@/lib/api";

export const instant = false;

const bambooBenefits = [
  {
    icon: Wind,
    title: "Breathable Comfort",
    description:
      "Soft, breathable fabric designed to keep you comfortable throughout the day.",
  },
  {
    icon: Heart,
    title: "Gentle on Skin",
    description: "A smooth, soft touch for your everyday intimate wear.",
  },
  {
    icon: Droplets,
    title: "Moisture Friendly",
    description:
      "Bamboo-based fabric designed with everyday freshness and comfort in mind.",
  },
  {
    icon: Leaf,
    title: "Thoughtful Fabric",
    description:
      "Made with bamboo pulp-based fabric, bringing a softer feel to daily essentials.",
  },
];

function formatPrice(price: number) {
  return `₹${price.toLocaleString("en-IN")}`;
}

export default async function HomePage() {
  let products: ApiProduct[] = [];

  try {
    // Fetch all active products instead of only featured products.
    products = await getProducts();
  } catch (error) {
    console.error("Failed to load Belamie products:", error);
  }

  return (
    <main className="overflow-hidden bg-[#fffdfb] text-[#382a2b]">
      {/* Hero slider */}
      <div className="container-width pt-4 sm:pt-6">
        <HeroSlider />
      </div>

      {/* Shop collections */}
      <section className="bg-[#fbf3f0] py-16 sm:py-20 mt-10 sm:mt-16">
        <div className="container-width">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.25em] text-[#c9232c]">
                FIND YOUR PERFECT FIT
              </p>
              <h2 className="mt-3 font-serif text-3xl sm:text-5xl">
                Explore our collections
              </h2>
              <p className="mt-3 text-sm text-[#806b67]">
                Everyday essentials, thoughtfully made for you.
              </p>
            </div>

            <Link
              href="/shop"
              className="group inline-flex items-center gap-2 border-b border-[#7d5158] pb-2 text-xs font-semibold tracking-wider text-[#7d5158] transition-colors duration-300 hover:border-[#684149] hover:text-[#684149]"
            >
              SHOP ALL
              <ArrowUpRight
                size={15}
                className="transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:scale-110"
              />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <Link
                key={product._id}
                href={`/shop/${product.slug}`}
                className="group overflow-hidden bg-white"
              >
                {/* Product Image */}
                <div className="relative aspect-[4/5] overflow-hidden bg-[#f1e3df]">
                  {product.images?.[0] ? (
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      unoptimized
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-[#9b7774]">
                      Belamie
                    </div>
                  )}

                  <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#c9232c] shadow-sm transition group-hover:bg-[#c9232c] group-hover:text-white">
                    <ArrowUpRight size={17} />
                  </span>
                </div>

                {/* Product Details */}
                <div className="p-4 sm:p-5">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#c9232c]">
                    {product.category}
                  </p>

                  <h3 className="mt-2 font-serif text-lg sm:text-xl">
                    {product.name}
                  </h3>

                  <p className="mt-2 text-sm font-semibold text-[#68464b]">
                    {formatPrice(product.price)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Bamboo fabric story */}
      <section className="bg-[#f8e8e5]">
        <div className="grid md:grid-cols-2">
          <div className="relative min-h-[400px] md:min-h-[620px]">
            <Image
              src="https://images.unsplash.com/photo-1604881988758-f76ad2f7aac1?auto=format&fit=crop&w=1200&q=85"
              alt="Soft natural fabric and botanical elements"
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col justify-center px-6 py-14 sm:px-12 lg:px-20">
            <p className="text-[10px] font-semibold tracking-[0.25em] text-[#c9232c]">
              THE BELAMIE DIFFERENCE
            </p>

            <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
              A softer choice for your skin.
            </h2>

            <p className="mt-5 text-sm leading-7 text-[#806b67]">
              Your intimate wear is the first thing your skin experiences every
              day. That is why Belamie chooses ultra-soft bamboo pulp-based
              fabric, designed to make everyday comfort feel special.
            </p>

            <div className="mt-9 grid grid-cols-2 gap-x-5 gap-y-8">
              {bambooBenefits.map(({ icon: Icon, title, description }) => (
                <div key={title}>
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#c9232c]">
                    <Icon size={21} strokeWidth={1.5} />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold">{title}</h3>
                  <p className="mt-2 text-xs leading-6 text-[#806b67]">
                    {description}
                  </p>
                </div>
              ))}
            </div>

            <Link
              href="/about"
              className="group mt-10 inline-flex w-fit items-center gap-3 border-b border-[#7d5158] pb-2 text-xs font-semibold tracking-wider text-[#7d5158]"
            >
              OUR STORY
              <ArrowRight
                size={15}
                className="transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:scale-110"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Brand promise */}
      <section className="container-width py-16 sm:py-20">
        <div className="text-center">
          <p className="text-[10px] font-semibold tracking-[0.25em] text-[#c9232c]">
            WHY BELAMIE
          </p>

          <h2 className="mt-3 font-serif text-3xl sm:text-5xl">
            Comfort is our love language.
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
          {[
            {
              icon: Wind,
              title: "Breathable",
            },
            {
              icon: Heart,
              title: "Hypo-Allergenic",
            },
            {
              icon: Thermometer,
              title: "Thermo-Regulating",
            },
            {
              icon: Droplets,
              title: "Moisture Wicking",
            },
            {
              icon: ShieldCheck,
              title: "Anti-Bacterial",
            },
            {
              icon: RefreshCw,
              title: "Odor Resistance",
            },
          ].map(({ icon: Icon, title }) => (
            <div key={title} className="flex flex-col items-center text-center">
              <div className="flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full bg-[#f9e9e6] text-[#c9232c]">
                <Icon
                  size={42}
                  strokeWidth={1.3}
                  className="h-10 w-10 sm:h-12 sm:w-12"
                />
              </div>

              <h3 className="mt-4 text-[11px] sm:text-xs font-semibold tracking-wide text-[#806b67]">
                {title}
              </h3>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews placeholder until real reviews are connected */}
      <section className="bg-[#fbf3f0] px-5 py-16 text-center sm:py-20">
        <p className="text-[10px] font-semibold tracking-[0.25em] text-[#c9232c]">
          YOUR VOICE MATTERS
        </p>
        <h2 className="mt-3 font-serif text-3xl sm:text-5xl">
          Your comfort story starts here.
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#806b67]">
          Tried Belamie? We would love to hear about your experience. Your
          feedback helps us make every wear better.
        </p>
        <Link
          href="/contact"
          className="mt-8 inline-flex items-center gap-3 bg-[#7d5158] px-7 py-4 text-[10px] font-semibold tracking-widest text-white transition hover:bg-[#684149]"
        >
          SHARE YOUR EXPERIENCE <ArrowRight size={15} />
        </Link>
      </section>
    </main>
  );
}
