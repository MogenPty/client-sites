import { z } from "zod";

export const TenantConfigSchema = z.object({
  name: z.string(),
  template: z.string(),
  theme: z.object({
    primary: z.string(),
    secondary: z.string(),
    bg: z.string(),
  }),
  logo: z.string(),
  domains: z.array(z.string()).default([]),
  forcedDomain: z.string().optional(),
  pages: z.record(z.string(), z.any()),
});
