"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // In production, send this to your error-monitoring service (see the
    // Monitoring section of the README) instead of just the console.
    console.error("[app error]", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-cream px-6">
      <Card className="max-w-md text-center">
        <h1 className="font-display text-2xl text-navy">Something went wrong</h1>
        <p className="mt-2 text-sm text-navy/60">
          That's on us, not you. Your trip answers are safe, nothing here was lost.
        </p>
        <Button className="mt-6" onClick={reset}>Try again</Button>
      </Card>
    </div>
  );
}
