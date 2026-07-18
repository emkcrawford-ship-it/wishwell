import Link from "next/link";
import { NavBar } from "@/components/nav/NavBar";
import { Footer } from "@/components/nav/Footer";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <>
      <NavBar />
      <main className="mx-auto flex min-h-[50vh] max-w-lg items-center px-6 py-16">
        <Card className="w-full text-center">
          <p className="font-stub text-xs uppercase tracking-widest text-gold-dark">404</p>
          <h1 className="mt-2 font-display text-2xl text-navy">We couldn't find that page</h1>
          <p className="mt-2 text-sm text-navy/60">
            The link might be old, or the trip may have moved. Let's get you back on track.
          </p>
          <Link href="/" className="mt-6 inline-block">
            <Button>Back to homepage</Button>
          </Link>
        </Card>
      </main>
      <Footer />
    </>
  );
}
