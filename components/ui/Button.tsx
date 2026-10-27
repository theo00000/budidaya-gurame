import type { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger";
};

const gaya = {
  primary: "bg-emerald-800 text-white hover:bg-emerald-900",
  ghost: "border border-gray-300 bg-white text-gray-800 hover:bg-gray-50",
  danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
};

export default function Button({
  variant = "primary",
  className = "",
  ...rest
}: Props) {
  return (
    <button
      {...rest}
      className={`rounded-md px-4 py-2 text-sm font-medium transition disabled:opacity-50 ${gaya[variant]} ${className}`}
    />
  );
}
