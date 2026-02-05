import { ContactInfoProps } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MapPin, Phone } from "lucide-react";

export function ContactInfo({ branches }: ContactInfoProps) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {branches.map((branch, index) => (
        <Card key={index}>
          <CardHeader>
            <CardTitle>{branch.name || "Main Office"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {branch.address && (
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-gray-500 mt-1" />
                <p className="text-sm">{branch.address}</p>
              </div>
            )}
            {branch.phone && (
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-gray-500" />
                <p className="text-sm">{branch.phone}</p>
              </div>
            )}
            {branch.email && (
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-gray-500" />
                <p className="text-sm">{branch.email}</p>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
