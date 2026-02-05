import { ContentProps } from "@/lib/types";

export function Content({ content }: ContentProps) {
  return (
    <div className="prose prose-lg max-w-none text-gray-700 leading-relaxed">
      {content.split("\n").map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
    </div>
  );
}
