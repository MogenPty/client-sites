import { loadTenantConfig } from "@/lib/loadTenant";
import FullLayout from "./templates/full";
import MinimalLayout from "./templates/minimal";
import ModernLayout from "./templates/modern";

interface Props {
  children: React.ReactNode;
  params: Promise<{ tenant: string }>;
}

export default async function TemplateSelector({ children, params }: Props) {
  const _params = await params;
  const config = await loadTenantConfig(_params.tenant);
  const TemplateMap: Record<string, React.ComponentType<any>> = {
    minimal: MinimalLayout,
    full: FullLayout,
    modern: ModernLayout,
  };
  const templateKey = config.template || "full";
  const SelectedTemplate = TemplateMap[templateKey] ?? TemplateMap.full;
  return <SelectedTemplate config={config}>{children}</SelectedTemplate>;
}
