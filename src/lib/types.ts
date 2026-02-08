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
  | { id: "hero"; type: "Hero"; props: HeroProps }
  | { id: "testimonials"; type: "Testimonials"; props: TestimonialsProps }
  | { id: "content"; type: "Content"; props: ContentProps }
  | { id: "show-map"; type: "ShowMap"; props: MapProps }
  | { id: "contact-form"; type: "ContactForm"; props: ContactFormProps }
  | { id: "contact-info"; type: "ContactInfo"; props: ContactInfoProps }
  | { id: "price-list"; type: "PriceList"; props: PriceListProps };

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
  logo?: string;
  domains: string[];
  forcedDomain?: string | null;
  pages: Record<string, PageConfig>;
}

export interface TenantDomainConfig {
  tenant: string;
  domains: string[];
  forcedDomain?: string | null;
}

export interface DomainRegistry {
  domains: TenantDomainConfig[];
}
