import type { ComponentProps } from "react";

export function Input({ className = "", ...rest }: ComponentProps<"input">) {
  return <input className={`w-full rounded-md border-2 border-lijn bg-background text-foreground placeholder:text-muted-foreground px-3 py-2 text-base ${className}`} {...rest} />;
}
