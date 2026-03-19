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

// Types for Neon Auth

export interface User {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string;
  createdAt: string;
  updatedAt: string;
  role?: string;
  banned?: boolean;
  banReason?: string;
  banExpires?: string;
}

export interface Session {
  id: string;
  expiresAt: string;
  token: string;
  createdAt: string;
  updatedAt: string;
  ipAddress?: string;
  userAgent?: string;
  userId: string;
  impersonatedBy?: string;
  activeOrganizationId?: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  createdAt: string;
  metadata?: string;
}

export interface Account {
  id: string;
  accountId: string;
  providerId: string;
  userId: string;
  accessToken?: string;
  refreshToken?: string;
  idToken?: string;
  accessTokenExpiresAt?: string;
  refreshTokenExpiresAt?: string;
  scope?: string;
  password?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Verification {
  id: string;
  identifier: string;
  value: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface Jwk {
  id: string;
  publicKey: string;
  privateKey: string;
  createdAt: string;
  expiresAt?: string;
}

export interface Member {
  id: string;
  organizationId: string;
  userId: string;
  role: string;
  createdAt: string;
}

export interface Invitation {
  id: string;
  organizationId: string;
  email: string;
  role?: string;
  status: string;
  expiresAt: string;
  createdAt: string;
  inviterId: string;
}

// Types for Application

export interface Tenant {
  id: string;
  tenantCode: string;
  name: string;
  template: string;
  logo?: string;
  theme: Record<string, unknown>;
  forcedDomain?: string | null;
  createdAt: string;
}

export interface Domain {
  domain: string;
  tenantId: string;
}

export interface Page {
  id: string;
  tenantId: string;
  slug: string;
  title: string;
  components: Record<string, unknown>;
  updatedAt: string;
}

export interface TenantUser {
  tenantId: string;
  userId: string;
  role: string;
}
