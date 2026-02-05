export type HeroProps = {
  title: string;
  subtitle: string;
  image: string;
  cta?: {
    text: string;
    href: string;
  };
};

export type TestimonialItem = {
  name: string;
  text: string;
  role?: string;
  image?: string;
};

export type TestimonialsProps = {
  items: TestimonialItem[];
  settings: {
    showFaces: boolean;
    autoScroll: boolean;
    limit: number; // -1 for all, 0 for disabled
  };
};

export type ContentProps = {
  content: string;
};

export type MapProps = {
  lat: number;
  lng: number;
  label: string;
  zoom?: number;
};

export type ContactFormProps = {
  handler: "resend" | "formspree";
  config: {
    email?: string;
    formId?: string;
  };
};

export type ContactBranch = {
  name?: string;
  address?: string;
  phone?: string;
  email?: string;
};

export type ContactInfoProps = {
  branches: ContactBranch[];
};

export type ServiceListItem = {
  name: string;
  type: "included" | "optional";
  price?: string; // e.g. "R50/pm"
};

export type PriceItem = {
  name: string;
  price: string;
  description?: string;
  features?: ServiceListItem[];
};

export type PriceListProps = {
  items: PriceItem[];
};

export type ComponentConfig =
  | { type: "Hero"; props: HeroProps }
  | { type: "Testimonials"; props: TestimonialsProps }
  | { type: "Content"; props: ContentProps }
  | { type: "Map"; props: MapProps }
  | { type: "ContactForm"; props: ContactFormProps }
  | { type: "ContactInfo"; props: ContactInfoProps }
  | { type: "PriceList"; props: PriceListProps };

export interface PageConfig {
  title: string;
  slug?: string;
  components: ComponentConfig[];
}

export interface TenantConfig {
  name: string;
  template: string;
  theme: {
    primary: string;
    secondary: string;
    bg: string;
  };
  logo: string;
  pages: Record<string, PageConfig>;
}
