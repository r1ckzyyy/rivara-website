import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — Rivara",
  description:
    "How Rivara collects, processes, and protects school, student, and employee data under institutional contracts and applicable data protection laws.",
};

export default function PrivacyPolicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
