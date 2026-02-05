import React from "react";
import { ComponentConfig } from "@/lib/types";

// We will import these dynamically or statically as we create them.
// For now, we'll create placeholders inline or import if they exist.
// Since we haven't created the actual blocks yet, I will setup the structure.

// Import blocks
import { Hero } from "@/components/blocks/hero";
import { Testimonials } from "@/components/blocks/testimonials";
import { Content } from "@/components/blocks/content";
import { ContactInfo } from "@/components/blocks/contact-info";
import { PriceList } from "@/components/blocks/price-list";
import { ContactForm } from "@/components/blocks/contact-form";
import { Map } from "@/components/blocks/map";

const MissingComponent = ({ type }: { type: string }) => (
  <div className="p-4 border border-red-200 bg-red-50 text-red-700 rounded mb-4">
    Component type <strong>{type}</strong> not implemented yet.
  </div>
);

export function ContentRenderer({
  components,
}: {
  components: ComponentConfig[];
}) {
  if (!components || !Array.isArray(components)) {
    return null;
  }

  return (
    <div className="flex flex-col gap-8 md:gap-12">
      {components.map((component, index) => {
        switch (component.type) {
          case "Hero":
            return <Hero key={index} {...component.props} />;
          // case "Testimonials":
          //   return <Testimonials key={index} {...component.props} />;
          case "Content":
            return <Content key={index} {...component.props} />;
          case "Testimonials":
            return <Testimonials key={index} {...component.props} />;
          case "ContactInfo":
            return <ContactInfo key={index} {...component.props} />;
          case "PriceList":
            return <PriceList key={index} {...component.props} />;
          case "Map":
            return <Map key={index} {...component.props} />;
          case "ContactForm":
            return <ContactForm key={index} {...component.props} />;
          default:
            return (
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              <MissingComponent key={index} type={(component as any).type} />
            );
        }
      })}
    </div>
  );
}
