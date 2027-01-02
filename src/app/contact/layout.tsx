import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact Braindance about the catalog, partnerships, orders, accounts, or privacy requests.",
};

export default function ContactLayout({ children }: { children: ReactNode }) {
  return children;
}
