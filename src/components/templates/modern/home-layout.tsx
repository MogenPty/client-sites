import Link from "next/link";
import React from "react";

interface ModernHomeLayoutProps {
  config: any;
  children?: React.ReactNode;
}

export function ModernHomeLayout({ config }: ModernHomeLayoutProps) {
  const hero = config.hero || {};
  const services = config.pages?.services?.list || [];

  return (
    <div className="w-full text-slate-800">
      {/* Hero - Modern: Large Typography, Split or Overlay */}
      <section className="relative h-[80vh] flex items-center overflow-hidden bg-[var(--bg)]">
        <div className="absolute inset-0 z-0">
          {hero.image && (
            <img
              src={hero.image}
              alt="Hero"
              className="w-full h-full object-cover opacity-30"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--bg)] to-transparent"></div>
        </div>
        <div className="container mx-auto px-6 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="text-[var(--primary)] font-bold tracking-widest uppercase text-sm mb-4 block">
              Welcome to {config.name}
            </span>
            <h1 className="text-6xl md:text-7xl font-extrabold leading-tight mb-6">
              {hero.title}
            </h1>
            <p className="text-xl text-gray-600 mb-10 max-w-lg">
              {hero.subtitle}
            </p>
            <div className="flex gap-4">
              <Link
                href="/contact"
                className="px-8 py-4 bg-[var(--primary)] text-white font-bold rounded-lg hover:bg-opacity-90 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
              >
                Get Started
              </Link>
              <Link
                href="/about"
                className="px-8 py-4 bg-white text-gray-800 font-bold rounded-lg border border-gray-200 hover:border-gray-300 transition-all"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services - Grid with icons/cards */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-6">
          <div className="flex justify-between items-end mb-16">
            <div>
              <h2 className="text-4xl font-bold mb-4">Our Expertise</h2>
              <div className="h-1 w-20 bg-[var(--secondary)]"></div>
            </div>
            <Link
              href="/services"
              className="text-[var(--primary)] font-bold hover:underline"
            >
              View All Services &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((item: string, i: number) => (
              <div
                key={i}
                className="group p-8 bg-gray-50 rounded-2xl hover:bg-[var(--primary)] hover:text-white transition-all duration-300"
              >
                <div className="text-4xl mb-6 text-[var(--secondary)] group-hover:text-white transition-colors">
                  ✦
                </div>
                <h3 className="text-2xl font-bold mb-4">{item}</h3>
                <p className="text-gray-500 group-hover:text-white/80">
                  Delivering excellence in every detail of our{" "}
                  {item.toLowerCase()} services.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA - Big Bold */}
      <section className="py-32 bg-[var(--secondary)] text-white text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-10 font-black text-9xl">
          START
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <h2 className="text-5xl font-bold mb-8">
            Ready to elevate your experience?
          </h2>
          <button className="px-10 py-5 bg-white text-[var(--secondary)] font-bold text-lg rounded-full shadow-2xl hover:scale-105 transition-transform">
            Let's Talk
          </button>
        </div>
      </section>

      {/* Testimonials - Carousel style look (static) */}
      <section className="py-24 bg-gray-50">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-16">
            What People Say
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white p-10 rounded-xl shadow-sm border border-gray-100"
              >
                <div className="flex text-yellow-400 mb-4">★★★★★</div>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  "An absolute game changer. The team went above and beyond our
                  expectations."
                </p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                  <div>
                    <div className="font-bold">Client Name</div>
                    <div className="text-xs text-gray-400">
                      CEO, Company {i}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 pt-20 pb-10">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-2">
              <h3 className="text-2xl font-black mb-6 text-[var(--primary)]">
                {config.name}
              </h3>
              <p className="text-gray-500 max-w-xs">
                Crafting digital experiences that matter. Innovation met with
                passion.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-6">Company</h4>
              <ul className="space-y-4 text-gray-500">
                <li>About Us</li>
                <li>Careers</li>
                <li>Press</li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6">Resources</h4>
              <ul className="space-y-4 text-gray-500">
                <li>Blog</li>
                <li>Help Center</li>
                <li>Contact</li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-400 pt-8 border-t border-gray-50">
            <p>&copy; {config.name}. All rights reserved.</p>
            <div className="flex gap-6 mt-4 md:mt-0">
              <span>Twitter</span>
              <span>LinkedIn</span>
              <span>Instagram</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
