import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Ruler } from "lucide-react";

const sizes = [
  { size: "S", waist: "80 cm" },
  { size: "M", waist: "85 cm" },
  { size: "L", waist: "90 cm" },
  { size: "XL", waist: "95 cm" },
  { size: "2XL", waist: "100 cm" },
  { size: "3XL", waist: "105 cm" },
];

export default function SizeGuidePage() {
  return (
    <main className="min-h-screen bg-[#fffaf8] text-[#392b2b]">
      {/* Hero */}
      <section className="bg-[#f9e9e7] px-5 py-16 text-center md:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#a65e70]">
          Find your perfect fit
        </p>

        <h1 className="mt-5 font-serif text-5xl md:text-7xl">
          Size <span className="italic text-[#a65e70]">Guide</span>
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[#806e6b] md:text-base">
          The right fit makes all the difference. Use our size guide to find
          your comfortable everyday fit with Belamie.
        </p>
      </section>

      {/* Size chart image */}
      <section className="px-5 py-16 md:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 text-center">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-[#a65e70]">
              <Ruler size={16} />
              Measurement chart
            </span>

            <h2 className="mt-4 font-serif text-3xl md:text-4xl">
              Know your size
            </h2>

            <p className="mt-3 text-sm text-[#806e6b]">
              Refer to the chart below for waist measurements.
            </p>
          </div>

          <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl bg-[#ffd0d0] p-3 shadow-sm sm:p-6">
            <Image
              src="/size-chart.png"
              alt="Belamie size chart showing sizes S to 3XL and waist measurements"
              width={1080}
              height={1080}
              priority
              className="h-auto w-full rounded-2xl"
            />
          </div>
        </div>
      </section>

      {/* Text size chart */}
      <section className="bg-white px-5 py-16">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 text-center">
            <h2 className="font-serif text-3xl md:text-4xl">
              Size at a glance
            </h2>
            <p className="mt-3 text-sm text-[#806e6b]">
              Waist measurements in centimetres.
            </p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#eedbd8]">
            <table className="w-full text-center text-sm">
              <thead className="bg-[#f9e9e7] text-[#71394b]">
                <tr>
                  <th className="px-5 py-5 font-semibold">Size</th>
                  <th className="px-5 py-5 font-semibold">Waist (cm)</th>
                </tr>
              </thead>

              <tbody>
                {sizes.map((item) => (
                  <tr
                    key={item.size}
                    className="border-t border-[#f0e1de] transition hover:bg-[#fff8f6]"
                  >
                    <td className="px-5 py-4 font-medium">{item.size}</td>
                    <td className="px-5 py-4 text-[#806e6b]">{item.waist}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Measuring tips */}
      <section className="px-5 py-16 md:py-20">
        <div className="mx-auto grid max-w-5xl gap-10 rounded-3xl bg-[#f9e9e7] p-7 sm:p-10 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#a65e70]">
              A little fit advice
            </p>

            <h2 className="mt-4 font-serif text-3xl md:text-4xl">
              How to measure your waist
            </h2>

            <p className="mt-5 text-sm leading-7 text-[#806e6b]">
              Use a flexible measuring tape around your natural waist. Keep the
              tape comfortably snug, without pulling it too tight. Keep it
              parallel to the floor while measuring.
            </p>
          </div>

          <div className="rounded-2xl bg-white p-7">
            <div className="space-y-5 text-sm text-[#806e6b]">
              <p>
                <strong className="text-[#71394b]">01.</strong> Stand naturally
                and relax your stomach.
              </p>
              <p>
                <strong className="text-[#71394b]">02.</strong> Wrap the
                measuring tape around your natural waist.
              </p>
              <p>
                <strong className="text-[#71394b]">03.</strong> Note the
                measurement in centimetres.
              </p>
              <p>
                <strong className="text-[#71394b]">04.</strong> Compare your
                measurement with our size chart.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-20 text-center">
        <h2 className="font-serif text-3xl md:text-4xl">
          Still need a little help?
        </h2>

        <p className="mt-4 text-sm text-[#806e6b]">
          We are happy to help you find your comfortable fit.
        </p>

        <Link
          href="/contact"
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#71394b] px-8 py-4 text-sm text-white transition hover:bg-[#54283a]"
        >
          Contact Us
          <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  );
}
