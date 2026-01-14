import { loadTenant } from "@/lib/loadTenant";
import MinimalLayout from "./templates/minimal";
import FullLayout from "./templates/full";
import ModernLayout from "./templates/modern";

interface Props {
  children: React.ReactNode;
  params: { tenant: string };
}

export default async function TemplateSelector({ children, params }: Props) {
  const config = await loadTenant(params.tenant);
  const TemplateMap: Record<string, React.ComponentType<any>> = {
    minimal: MinimalLayout,
    full: FullLayout,
    modern: ModernLayout,
  };
  const SelectedTemplate = TemplateMap[config.layout || "full"];
  return <SelectedTemplate config={config}>{children}</SelectedTemplate>;
}
