import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create an Account | Wishwell",
  description: "Create a free Wishwell account to start planning your Disney vacation.",
  robots: { index: false, follow: false },
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
