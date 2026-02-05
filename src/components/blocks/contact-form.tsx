"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ContactFormProps } from "@/lib/types";

export function ContactForm({ handler, config }: ContactFormProps) {
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    // TODO: Implement actual submission logic based on handler type
    // Consider using a toast notification for user feedback
    const data = Object.fromEntries(formData);
    console.log("Submitting to", handler, "with config", config, "data:", data);
    alert("Message sent! (Simulation)");
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-4">
      <div className="space-y-2">
        <div className="space-y-2">
          <label htmlFor={`name-${handler}`} className="text-sm font-medium">
            Name
          </label>
          <Input
            id={`name-${handler}`}
            name="name"
            required
            placeholder="Your name"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor={`email-${handler}`} className="text-sm font-medium">
            Email
          </label>
          <Input
            id={`email-${handler}`}
            name="email"
            type="email"
            required
            placeholder="name@example.com"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor={`message-${handler}`} className="text-sm font-medium">
            Message
          </label>
          <Textarea
            id={`message-${handler}`}
            name="message"
            required
            placeholder="How can we help?"
            rows={4}
          />
        </div>{" "}
      </div>

      <div className="space-y-2">
        <label htmlFor={`email-${handler}`} className="text-sm font-medium">
          Email
        </label>
        <Input
          id={`email-${handler}`}
          name="email"
          type="email"
          required
          placeholder="name@example.com"
        />
      </div>

      <div className="space-y-2">
        <label htmlFor={`message-${handler}`} className="text-sm font-medium">
          Message
        </label>
        <Textarea
          id={`message-${handler}`}
          name="message"
          required
          placeholder="How can we help?"
          rows={4}
        />
      </div>

      <Button type="submit" className="w-full">
        Send Message
      </Button>
    </form>
  );
}
