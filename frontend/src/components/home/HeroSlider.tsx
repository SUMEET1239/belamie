"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const slides = [
  {
    eyebrow: "INTRODUCING BELAMIE",
    title: "Your skin deserves a softer touch.",
    description:
      "Discover everyday essentials crafted with ultra-soft bamboo fabric.",
    button: "EXPLORE COLLECTION",
    href: "/shop",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1600&q=85",
  },
  {
    eyebrow: "COMFORT THAT CARES",
    title: "Make every wear a skin care ritual.",
    description:
      "Thoughtfully designed intimate wear for comfort, confidence and care.",
    button: "DISCOVER BELAMIE",
    href: "/shop",
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=85",
  },
  {
    eyebrow: "YOUR EVERYDAY ESSENTIALS",
    title: "Feel beautiful. Feel comfortable.",
    description:
      "Find your perfect fit across our thoughtfully curated collections.",
    button: "SHOP ALL PRODUCTS",
    href: "/shop",
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=85",
  },
];

export default function HeroSlider() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  const slide = slides[active];

  function previous() {
    setActive((current) => (current - 1 + slides.length) % slides.length);
  }

  function next() {
    setActive((current) => (current + 1) % slides.length);
  }

  return (
    <section className="w-full overflow-hidden bg-[#F8F4F0]">
      <div className="grid grid-cols-1 md:min-h-[600px] md:grid-cols-2 lg:min-h-[680px]">
        {/* CONTENT */}
        <div className="flex flex-col justify-center px-6 py-12 sm:px-10 sm:py-16 md:px-10 lg:px-16 xl:px-20">
          <p className="text-[10px] font-semibold tracking-[0.3em] text-[#713E4B] sm:text-xs">
            {slide.eyebrow}
          </p>

          <h1 className="mt-5 max-w-xl font-serif text-4xl leading-[1.12] tracking-tight text-[#3D3030] sm:text-5xl md:text-5xl lg:text-6xl xl:text-7xl">
            {slide.title}
          </h1>

          <p className="mt-5 max-w-md text-sm leading-7 text-[#786C68] sm:mt-6 sm:text-base">
            {slide.description}
          </p>

          <Link
            href={slide.href}
            className="mt-7 inline-flex w-fit items-center gap-5 bg-[#7d5158] px-6 py-4 text-[10px] font-semibold tracking-[0.16em] text-white transition-all duration-300 hover:bg-[#684149] sm:mt-9 sm:gap-8 sm:px-7"
          >
            {slide.button}
            <ArrowRight size={17} />
          </Link>

          {/* SLIDER INDICATORS */}
          <div className="mt-9 flex items-center gap-3 sm:mt-12 md:mt-14">
            {slides.map((item, index) => (
              <button
                key={item.eyebrow}
                type="button"
                aria-label={`Go to slide ${index + 1}`}
                aria-current={active === index ? "true" : undefined}
                onClick={() => setActive(index)}
                className={`h-[3px] transition-all duration-300 ${
                  active === index ? "w-12 bg-[#713E4B]" : "w-6 bg-[#D8CDC7]"
                }`}
              />
            ))}

            <span className="ml-2 text-[10px] tracking-widest text-[#786C68]">
              0{active + 1} / 0{slides.length}
            </span>
          </div>
        </div>

        {/* IMAGE */}
        <div className="relative aspect-[4/3] w-full sm:aspect-[16/10] md:aspect-auto md:min-h-full">
          <Image
            key={slide.image}
            src={slide.image}
            alt="Belamie collection"
            fill
            priority
            unoptimized
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#3D3030]/10 to-transparent md:bg-gradient-to-r md:from-[#F8F4F0]/10 md:to-transparent" />

          {/* SLIDER CONTROLS */}
          <div className="absolute bottom-4 right-4 flex gap-2 sm:bottom-6 sm:right-6 md:bottom-8 md:right-8">
            <button
              onClick={previous}
              aria-label="Previous slide"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F8F4F0]/95 text-[#3D3030] transition hover:bg-[#713E4B] hover:text-white sm:h-11 sm:w-11"
            >
              <ArrowLeft size={18} />
            </button>

            <button
              onClick={next}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F8F4F0]/95 text-[#3D3030] transition hover:bg-[#713E4B] hover:text-white sm:h-11 sm:w-11"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
