"use client";

import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ComponentConfig, ContentProps, HeroProps } from "@/lib/types";

interface ComponentEditorProps {
  type: string;
  props: ComponentConfig["props"];
  onChange: (updatedProps: Partial<ComponentConfig["props"]>) => void;
}

export function ComponentEditor({
  type,
  props,
  onChange,
}: ComponentEditorProps) {
  const heroTitleId = useId();
  const heroSubtitleId = useId();
  const heroImageId = useId();
  const heroCtaTextId = useId();
  const heroCtaHrefId = useId();
  const contentBodyId = useId();

  const handleChange = (key: string, value: string | number | boolean) => {
    onChange({ ...props, [key]: value });
  };

  const handleNestedChange = (
    parentKey: string,
    key: string,
    value: string,
  ) => {
    const parent =
      ((props as Record<string, unknown>)[parentKey] as
        | Record<string, unknown>
        | undefined) || {};
    onChange({
      ...props,
      [parentKey]: {
        ...parent,
        [key]: value,
      },
    });
  };

  switch (type) {
    case "Hero": {
      const heroProps = props as HeroProps;
      return (
        <div className="grid gap-4">
          <div className="grid gap-2">
            <label
              htmlFor={heroTitleId}
              className="text-sm font-semibold text-zinc-700"
            >
              Title
            </label>
            <Input
              id={heroTitleId}
              value={heroProps.title}
              onChange={(e) => handleChange("title", e.target.value)}
              placeholder="Main Headline"
            />
          </div>
          <div className="grid gap-2">
            <label
              htmlFor={heroSubtitleId}
              className="text-sm font-semibold text-zinc-700"
            >
              Subtitle
            </label>
            <Textarea
              id={heroSubtitleId}
              value={heroProps.subtitle}
              onChange={(e) => handleChange("subtitle", e.target.value)}
              placeholder="Supportive text below the headline"
              rows={2}
            />
          </div>
          <div className="grid gap-2">
            <label
              htmlFor={heroImageId}
              className="text-sm font-semibold text-zinc-700"
            >
              Image URL
            </label>
            <Input
              id={heroImageId}
              value={heroProps.image}
              onChange={(e) => handleChange("image", e.target.value)}
              placeholder="https://example.com/image.jpg"
            />
          </div>
          <div className="grid grid-cols-2 gap-4 border-t border-zinc-100 pt-4 mt-2">
            <div className="grid gap-2">
              <label
                htmlFor={heroCtaTextId}
                className="text-sm font-semibold text-zinc-700"
              >
                CTA Text
              </label>
              <Input
                id={heroCtaTextId}
                value={heroProps.cta?.text || ""}
                onChange={(e) =>
                  handleNestedChange("cta", "text", e.target.value)
                }
                placeholder="Button Label"
              />
            </div>
            <div className="grid gap-2">
              <label
                htmlFor={heroCtaHrefId}
                className="text-sm font-semibold text-zinc-700"
              >
                CTA Link
              </label>
              <Input
                id={heroCtaHrefId}
                value={heroProps.cta?.href || ""}
                onChange={(e) =>
                  handleNestedChange("cta", "href", e.target.value)
                }
                placeholder="/contact"
              />
            </div>
          </div>
        </div>
      );
    }

    case "Content": {
      const contentProps = props as ContentProps;
      return (
        <div className="grid gap-2">
          <label
            htmlFor={contentBodyId}
            className="text-sm font-semibold text-zinc-700"
          >
            Body Content
          </label>
          <Textarea
            id={contentBodyId}
            value={contentProps.content}
            onChange={(e) => handleChange("content", e.target.value)}
            placeholder="Type your content here..."
            className="min-h-50"
          />
        </div>
      );
    }

    case "Testimonials": {
      return (
        <div className="p-4 bg-zinc-50 rounded-lg border border-zinc-200">
          <p className="text-sm text-zinc-500 italic">
            Testimonial editing is coming soon. You can currently view the raw
            data in the database.
          </p>
        </div>
      );
    }

    default:
      return (
        <div className="p-4 bg-zinc-50 rounded-lg border border-zinc-200">
          <p className="text-sm text-zinc-500 italic">
            Editor for block type <strong>{type}</strong> is not implemented
            yet.
          </p>
          <pre className="text-[10px] mt-2 bg-zinc-100 p-2 rounded overflow-auto max-h-32">
            {JSON.stringify(props, null, 2)}
          </pre>
        </div>
      );
  }
}
