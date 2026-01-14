import Link from "next/link";
import React from "react";

interface FullHomeLayoutProps {
  config: any;
  children?: React.ReactNode;
}

export function FullHomeLayout({ config }: FullHomeLayoutProps) {
  // Extract data from config or fallbacks
  const hero = config.hero || {};
  const services = config.pages?.services?.list || [];

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="bg-gray-50 py-20 px-4 text-center">
        <h1 className="text-5xl font-bold mb-6 text-[var(--primary)]">
          {hero.title}
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          {hero.subtitle}
        </p>
        {hero.image && (
          <img
            src={hero.image}
            alt="Hero"
            className="mx-auto rounded-lg shadow-xl max-h-[500px] object-cover"
          />
        )}
      </section>

      {/* Services Section */}
      <section className="py-16 bg-white container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-12 text-[var(--primary)]">
          Our Services
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {services.map((item: string, i: number) => (
            <div
              key={i}
              className="p-6 border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 bg-[var(--bg)] rounded-full flex items-center justify-center mb-4 text-[var(--primary)] font-bold">
                {i + 1}
              </div>
              <h3 className="text-xl font-semibold mb-2">{item}</h3>
              <p className="text-gray-500">
                Premium quality service tailored for your needs.
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-[var(--primary)] text-white py-20 px-4 text-center">
        <h2 className="text-3xl font-bold mb-6">Ready to get started?</h2>
        <p className="text-lg opacity-90 mb-8 max-w-xl mx-auto">
          Join us today and experience the difference.
        </p>
        <Link
          href="/contact"
          className="bg-white text-[var(--primary)] px-8 py-3 rounded-full font-bold hover:bg-gray-100 transition-colors inline-block"
        >
          Contact Us
        </Link>
      </section>

      {/* Testimonial Section (Placeholder) */}
      <section className="py-16 bg-gray-50 container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-12 text-[var(--primary)]">
          Client Stories
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="bg-white p-8 rounded-2xl shadow-sm italic text-gray-600"
            >
              "This service completely transformed our business workflow. Highly
              recommended!"
              <div className="mt-4 font-bold text-gray-900 not-italic">
                - Satisfied Client {i}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="container mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">{config.name}</h3>
            <p className="text-gray-400">
              Making the world better, one click at a time.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-4">Links</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link href="/" className="hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white">
                  About
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white">
                  Services
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Legal</h4>
            <ul className="space-y-2 text-gray-400">
              <li>Privacy Policy</li>
              <li>Terms of Service</li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Contact</h4>
            <div className="text-gray-400">
              {/* Placeholder or config data if available */}
              <p>contact@example.com</p>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-500">
          &copy; {new Date().getFullYear()} {config.name}. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
