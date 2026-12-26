import type { ComponentProps } from "react";

export function Input({ className = "", ...rest }: ComponentProps<"input">) {
  return <input className={`w-full rounded-md border bg-background px-3 py-2 text-base ${className}`} {...rest} />;
}
