import type { ButtonHTMLAttributes } from "react";

const VARIANTS = {
  default: "bg-primary text-primary-foreground hover:opacity-90",
  secondary: "bg-secondary text-secondary-foreground hover:opacity-80",
  outline: "border bg-background hover:bg-secondary",
};
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANTS; size?: "default" | "sm" };

export function Button({ variant = "default", size = "default", className = "", type = "button", ...rest }: Props) {
  return (
    <button
      type={type}
      className={`cursor-pointer rounded-md font-medium disabled:cursor-not-allowed disabled:opacity-50 ${size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2"} ${VARIANTS[variant]} ${className}`}
      {...rest}
    />
  );
}
