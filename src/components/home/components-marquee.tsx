"use client";

import React, { useEffect, useState } from "react";
import { Plus, ShieldCheck, Code2, Zap, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from "@/components/ui/modal";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { DISCORD_URL } from "@/lib/site-config";

interface RealTestimonial {
  id: string | number;
  quote: string;
  author: string;
  role: string;
  avatar: string;
}

const HONEST_HIGHLIGHTS = [
  {
    icon: Code2,
    title: "Source-owned files",
    body: "Every free component lands directly in your repository as editable TypeScript—no black-box wrapper package.",
  },
  {
    icon: ShieldCheck,
    title: "MIT core, zero lock-in",
    body: "Use the public CLI registry and animated icons in personal and commercial projects at zero cost.",
  },
  {
    icon: Zap,
    title: "Lightweight by default",
    body: "CSS-first tokens and tree-shaken imports keep production bundles lean with 0 kB runtime overhead.",
  },
  {
    icon: Lock,
    title: "Zero CLI telemetry",
    body: "No analytics, cookies, or tracking in the CLI—it only fetches the component JSON you request.",
  },
] as const;

export function ComponentsMarquee() {
  const [testimonials, setTestimonials] = useState<RealTestimonial[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [formData, setFormData] = useState({ name: "", role: "", quote: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function fetchTestimonials() {
      if (!supabase) return;
      const { data, error } = await supabase
        .from("testimonials")
        .select("id,author,role,quote,avatar")
        .eq("approved", true)
        .order("created_at", { ascending: false });

      if (!active || error || !data?.length) return;
      setTestimonials(
        data.map((row) => ({
          id: row.id,
          quote: row.quote,
          author: row.author,
          role: row.role || "Developer",
          avatar: row.avatar || String(row.author || "F").charAt(0).toUpperCase(),
        }))
      );
    }
    fetchTestimonials();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.quote.trim()) {
      toast.error("Missing fields", { description: "Name and feedback are required." });
      return;
    }
    if (!supabase) {
      toast.error("Unavailable", { description: "Feedback service is temporarily unavailable." });
      return;
    }

    setIsSubmitting(true);
    const { error } = await supabase.from("testimonials").insert([
      {
        author: formData.name.trim().slice(0, 80),
        role: formData.role.trim().slice(0, 80),
        quote: formData.quote.trim().slice(0, 500),
        rating: 5,
        avatar: formData.name.trim().charAt(0).toUpperCase(),
        approved: false,
      },
    ]);
    setIsSubmitting(false);

    if (error) {
      toast.error("Submission failed", { description: "Could not submit feedback. Please retry." });
    } else {
      toast.success("Thank you!", {
        description: "Your feedback was submitted and will appear once approved.",
      });
      setFormData({ name: "", role: "", quote: "" });
    }
  };

  const hasMore = testimonials.length > 8;
  const visible = showAll ? testimonials : testimonials.slice(0, 8);

  return (
    <section
      aria-label="Community feedback"
      className="py-16 md:py-20 border-b border-border/60"
    >
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              {testimonials.length > 0 ? "Community Voices" : "Built For Engineers"}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tighter text-foreground">
              {testimonials.length > 0
                ? "What builders are saying."
                : "Built in the open with real developers."}
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {testimonials.length > 0
                ? "Verified notes submitted by developers using Future UI in real projects."
                : "We don’t display placeholder reviews. Share your experience and approved notes will appear here."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Modal variant="glass" size="md" position="center">
              <ModalTrigger asChild>
                <Button
                  variant="outline"
                  color="default"
                  size="md"
                  className="h-10 rounded-lg gap-2 text-xs font-medium cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Share feedback</span>
                </Button>
              </ModalTrigger>
              <ModalContent>
                <ModalHeader>
                  <ModalTitle>Share your feedback</ModalTitle>
                  <ModalDescription>
                    Approved submissions appear on the Future UI community wall.
                  </ModalDescription>
                </ModalHeader>
                <ModalBody>
                  <div className="flex flex-col gap-4 mt-2">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-foreground">Name *</label>
                      <input
                        type="text"
                        className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                        placeholder="Your name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-foreground">Role / handle</label>
                      <input
                        type="text"
                        className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                        placeholder="Frontend Engineer"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-foreground">Feedback *</label>
                      <textarea
                        className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm min-h-[100px] resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                        placeholder="How are you using Future UI?"
                        value={formData.quote}
                        onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                      />
                    </div>
                  </div>
                </ModalBody>
                <ModalFooter>
                  <ModalClose asChild>
                    <Button variant="ghost">Cancel</Button>
                  </ModalClose>
                  <ModalClose asChild>
                    <Button variant="solid" onClick={handleSubmit} disabled={isSubmitting}>
                      Submit
                    </Button>
                  </ModalClose>
                </ModalFooter>
              </ModalContent>
            </Modal>

            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-card px-4 text-xs font-medium text-foreground transition-colors hover:bg-muted/60"
            >
              Join Discord
            </a>
          </div>
        </div>

        {/* Real approved testimonials → 4-column masonry wall */}
        {testimonials.length > 0 ? (
          <div className="relative">
            <div className="columns-1 sm:columns-2 lg:columns-4 gap-4 space-y-4">
              {visible.map((item) => (
                <article
                  key={item.id}
                  className="break-inside-avoid rounded-2xl border border-border bg-card p-5 space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted/60 font-mono text-xs font-semibold text-foreground">
                      {item.avatar}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {item.author}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {item.role}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed text-foreground/85 select-text">
                    {item.quote}
                  </p>
                </article>
              ))}
            </div>

            {hasMore && !showAll && (
              <div className="relative -mt-20 pt-24 pb-2 flex justify-center bg-gradient-to-t from-background via-background/90 to-transparent">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setShowAll(true)}
                  className="rounded-lg h-10 px-6 text-xs font-medium cursor-pointer"
                >
                  Show more
                </Button>
              </div>
            )}
          </div>
        ) : (
          /* Honest fallback (zero fake reviews) matching the 4-column layout */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {HONEST_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.title}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-muted/40 text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-base font-semibold tracking-tight text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.body}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
