import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex flex-1 flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-24 sm:py-32 bg-background text-foreground"
    >
      <div className="mx-auto flex w-full max-w-lg flex-col items-center text-center gap-6">
        <span className="inline-flex items-center rounded-full border border-border bg-muted/50 px-3 py-1 font-mono text-xs font-medium tracking-wider text-muted-foreground">
          ERROR 404
        </span>

        <div className="space-y-3">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-foreground">
            Page not found
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            The page or component route you requested doesn&apos;t exist or may have moved.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button asChild variant="solid" color="default" size="md">
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Link>
          </Button>
          <Button asChild variant="outline" color="default" size="md">
            <Link href="/components">
              <Compass className="h-4 w-4 mr-2" />
              Browse Components
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
