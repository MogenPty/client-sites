import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { PriceListProps } from "@/lib/types";

export function PriceList({ items }: PriceListProps) {
  return (
    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <Card
          key={item.name}
          className="flex flex-col relative overflow-hidden"
        >
          <CardHeader>
            <CardTitle>{item.name}</CardTitle>
            <CardDescription className="text-2xl font-bold text-primary">
              {item.price}
            </CardDescription>
            {item.description && (
              <p className="text-sm text-gray-500 mt-2">{item.description}</p>
            )}
          </CardHeader>
          <CardContent className="flex-1">
            {item.features && item.features.length > 0 && (
              <ul className="space-y-3 mt-4">
                {item.features.map((feature) => (
                  <li
                    key={`${item.name}-${feature.name}`}
                    className="flex items-start gap-2 text-sm"
                  >
                    {feature.type === "included" ? (
                      <Check className="h-5 w-5 text-green-500 shrink-0" />
                    ) : (
                      <X className="h-5 w-5 text-gray-300 shrink-0" />
                    )}
                    <span
                      className={
                        feature.type === "optional" ? "text-gray-500" : ""
                      }
                    >
                      {feature.name}
                      {feature.price && (
                        <span className="text-xs font-semibold ml-1 text-primary">
                          ({feature.price})
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
          <CardFooter>
            <Button
              className="w-full"
              onClick={() => {
                /* TODO: implement enquiry action */
              }}
              aria-label={`Enquire about ${item.name}`}
            >
              Enquire Now
            </Button>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}
