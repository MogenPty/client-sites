"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { TestimonialsProps } from "@/lib/types";

export function Testimonials({ items, settings }: TestimonialsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  // Filter based on limit
  const visibleItems =
    settings.limit > 0 && items.length > settings.limit
      ? items.slice(0, settings.limit)
      : items;

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % visibleItems.length);
  }, [visibleItems.length]);

  const prevSlide = () => {
    setCurrentIndex(
      (prev) => (prev - 1 + visibleItems.length) % visibleItems.length,
    );
  };

  useEffect(() => {
    if (settings.autoScroll && visibleItems.length > 1) {
      const interval = setInterval(() => {
        nextSlide();
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [settings.autoScroll, visibleItems.length, nextSlide]);

  // Early return for empty items
  if (settings.limit === 0 || visibleItems.length === 0) return null;

  // Simple carousel layout for now
  return (
    <section className="py-12">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold text-center w-full">
          What people say
        </h2>
      </div>

      <div className="relative max-w-4xl mx-auto px-12">
        {visibleItems.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-0 top-1/2 -translate-y-1/2"
              onClick={prevSlide}
              aria-label="Previous testimonial"
            >
              <ChevronLeft className="h-8 w-8" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-0 top-1/2 -translate-y-1/2"
              onClick={nextSlide}
              aria-label="Next testimonial"
            >
              <ChevronRight className="h-8 w-8" />
            </Button>{" "}
          </>
        )}

        <div className="overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {visibleItems.map((item, i) => (
              <div key={`${item.name}-${i}`} className="min-w-full px-4">
                <Card className="h-full">
                  <CardContent className="flex flex-col items-center text-center p-8 space-y-4">
                    {settings.showFaces && (
                      <Avatar className="h-16 w-16">
                        <AvatarImage src={item.image} />
                        <AvatarFallback>{item.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                    )}
                    <blockquote className="text-lg italic text-gray-700">
                      {item.text}
                    </blockquote>
                    <div>
                      <p className="font-semibold">{item.name}</p>
                      {item.role && (
                        <p className="text-sm text-gray-500">{item.role}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
