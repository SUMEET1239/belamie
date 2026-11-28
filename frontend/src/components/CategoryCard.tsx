import Image from "next/image";
import Link from "next/link";

type Props = {
  name: string;
  description: string;
  image: string;
  href: string;
};


export default function CategoryCard({
  name,
  description,
  image,
  href,
}: Props) {
  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#f4eae4]">
        <Image
          src={image}
          alt={name}
          fill
          unoptimized
          sizes="(max-width: 640px) 45vw, (max-width: 1024px) 25vw, 280px"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        <div className="absolute inset-x-3 bottom-4 text-center text-white">
          <h3 className="serif text-2xl sm:text-3xl">{name}</h3>
          <p className="mt-1 text-[10px] tracking-wider sm:text-xs">
            {description}
          </p>
        </div>
      </div>
      <p className="mt-3 text-center text-[10px] tracking-[0.15em] text-[#7b6c66]">
        EXPLORE COLLECTION
      </p>
    </Link>
  );
}
