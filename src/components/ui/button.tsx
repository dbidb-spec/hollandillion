import type { ButtonHTMLAttributes } from "react";

const VARIANTS = {
  default: "border-2 border-foreground bg-primary text-primary-foreground hover:bg-[#ff9345]",
  secondary: "border-2 border-foreground bg-secondary text-secondary-foreground hover:bg-white",
  outline: "border-2 border-[#1d3f94] bg-background text-foreground hover:bg-secondary",
};
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANTS; size?: "default" | "sm" };

export function Button({ variant = "default", size = "default", className = "", type = "button", ...rest }: Props) {
  return (
    <button
      type={type}
      className={`shrink-0 cursor-pointer whitespace-nowrap rounded-md font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2"} ${VARIANTS[variant]} ${className}`}
      {...rest}
    />
  );
}
