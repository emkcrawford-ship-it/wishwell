import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Log In | Wishwell",
  description: "Log in to your Wishwell account to access your saved Disney trip plans.",
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
