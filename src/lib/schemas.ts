import { z } from "zod";

export const TenantConfigSchema = z.object({
  name: z.string().min(1, "Name is required"),
  template: z.string().min(1, "Template is required"),
  theme: z.object({
    primary: z.string(),
    secondary: z.string(),
    bg: z.string(),
  }),
  logo: z.string().optional(),
  domains: z.array(z.string()).default([]),
  forcedDomain: z.string().optional(),
  pages: z.record(z.string(), z.any()),
});
