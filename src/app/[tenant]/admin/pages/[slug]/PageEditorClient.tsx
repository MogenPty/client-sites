"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ComponentEditor } from "@/components/admin/ComponentEditor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { updatePageComponents } from "@/lib/actions/admin-actions";
import type { ComponentConfig } from "@/lib/types";

interface PageEditorClientProps {
  tenantCode: string;
  slug: string;
  initialComponents: ComponentConfig[];
}

export function PageEditorClient({
  tenantCode,
  slug,
  initialComponents,
}: PageEditorClientProps) {
  const [components, setComponents] =
    useState<ComponentConfig[]>(initialComponents);
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<{
    message: string;
    type: "success" | "error" | null;
  }>({
    message: "",
    type: null,
  });
  const router = useRouter();

  const handleUpdateComponent = (
    index: number,
    updatedProps: Partial<ComponentConfig["props"]>,
  ) => {
    setComponents((current) => {
      const next = [...current];
      // We cast to any here because current[index] is a union type and TypeScript
      // can't guarantee the spread result matches the specific union member.
      // However, we know we are only updating partial props and keeping the same type/id.
      next[index] = {
        ...next[index],
        props: { ...next[index].props, ...updatedProps },
      } as ComponentConfig;
      return next;
    });
  };

  const handleSave = () => {
    setStatus({ message: "Saving...", type: null });
    startTransition(async () => {
      const result = await updatePageComponents(tenantCode, slug, components);
      if (result.success) {
        setStatus({ message: "Changes saved successfully!", type: "success" });
        router.refresh();
      } else {
        setStatus({ message: `Error: ${result.error}`, type: "error" });
      }
    });
  };

  return (
    <div className="flex flex-col gap-8 pb-20">
      <div className="flex justify-between items-center sticky top-24 bg-zinc-50/90 backdrop-blur-sm py-4 z-40 border-b border-zinc-200">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            onClick={() => router.back()}
            disabled={isPending}
          >
            Cancel
          </Button>
          {status.type && (
            <span
              className={`text-sm font-medium ${status.type === "success" ? "text-green-600" : "text-red-600"}`}
            >
              {status.message}
            </span>
          )}
        </div>
        <Button variant="black" onClick={handleSave} disabled={isPending}>
          {isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <div className="grid gap-6">
        {components.map((component, index) => (
          <Card
            key={`${component.id}-${index}`}
            className="border-zinc-200 shadow-sm overflow-hidden"
          >
            <CardHeader className="bg-zinc-50 border-b border-zinc-200 py-3 flex flex-row items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-zinc-900 text-white text-xs font-bold">
                  {index + 1}
                </span>
                <CardTitle className="text-sm font-bold uppercase tracking-wider text-zinc-600">
                  {component.type} Block
                </CardTitle>
              </div>
              <div className="text-[10px] font-mono text-zinc-400">
                ID: {component.id}
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <ComponentEditor
                type={component.type}
                props={component.props}
                onChange={(updatedProps) =>
                  handleUpdateComponent(index, updatedProps)
                }
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
