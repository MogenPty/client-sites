// Import blocks
import { ContactForm } from "@/components/blocks/contact-form";
import { ContactInfo } from "@/components/blocks/contact-info";
import { Content } from "@/components/blocks/content";
import { Hero } from "@/components/blocks/hero";
import { ShowMap } from "@/components/blocks/map";
import { PriceList } from "@/components/blocks/price-list";
import { Testimonials } from "@/components/blocks/testimonials";
import type { ComponentConfig } from "@/lib/types";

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
      {components.map((component) => {
        switch (component.type) {
          case "Hero":
            return <Hero key={`${component.id}`} {...component.props} />;
          case "Content":
            return <Content key={`${component.id}`} {...component.props} />;
          case "Testimonials":
            return (
              <Testimonials key={`${component.id}`} {...component.props} />
            );
          case "ContactInfo":
            return <ContactInfo key={`${component.id}`} {...component.props} />;
          case "PriceList":
            return <PriceList key={`${component.id}`} {...component.props} />;
          case "ShowMap":
            return <ShowMap key={`${component.id}`} {...component.props} />;
          case "ContactForm":
            return <ContactForm key={`${component.id}`} {...component.props} />;
          default: {
            const _component = component as ComponentConfig;
            return (
              <MissingComponent
                key={`missing-component-${_component.id}`}
                type={_component.type}
              />
            );
          }
        }
      })}
    </div>
  );
}
