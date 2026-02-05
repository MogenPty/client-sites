import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { HeroProps } from "@/lib/types";

export function Hero({ title, subtitle, image, cta }: HeroProps) {
  return (
    <section className="grid gap-10 md:grid-cols-2 items-center">
      <div className="space-y-6">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight">
          {title}
        </h1>
        <p className="text-lg text-gray-700">{subtitle}</p>

        {cta && (
          <div className="flex flex-wrap gap-4 mt-4">
            <Button asChild className="bg-primary hover:bg-secondary">
              <Link href={cta.href}>{cta.text}</Link>
            </Button>{" "}
          </div>
        )}
      </div>
      <div className="overflow-hidden rounded-xl shadow-2xl">
        <Image
          src={image}
          alt={title}
          width={900}
          height={600}
          className="w-full h-72 md:h-96 object-cover"
        />
      </div>
    </section>
  );
}
