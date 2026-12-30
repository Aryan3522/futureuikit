import { BILLING_EMAIL, MENDSPIRE_URL } from "@/lib/site-config";

export const metadata = { title: "Privacy Policy", alternates: { canonical: "/privacy" } };

import React from "react";
import { GlassPanel } from "@/components/ui/glass-panel";
import { Shield, Lock, Eye, Database } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="w-full relative selection:bg-primary/30 min-h-screen pb-24">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-secondary/10 blur-[120px] rounded-full opacity-50"></div>
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-primary/5 blur-[150px] rounded-full opacity-40"></div>
      </div>

      <div className="max-w-[800px] mx-auto px-6 pt-32 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl glass-mantle text-primary mb-6 ring-1 ring-border">
            <Shield size={32} />
          </div>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl tracking-tight mb-6 text-foreground">
            Privacy Policy
          </h1>
          <p className="text-xl text-muted-foreground font-light max-w-2xl mx-auto leading-relaxed">
            Future UI is a product of <a href={MENDSPIRE_URL} className="underline underline-offset-4 text-foreground">MendSpire</a>. MendSpire is the operator and billing entity for Future UI.
          </p>
        </div>

        <div className="space-y-8">
          <GlassPanel variant="heavy" className="p-8 md:p-10 relative overflow-hidden group">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-border relative z-10">
              <div className="p-3 rounded-xl glass-mantle text-primary border border-border">
                <Lock size={24} />
              </div>
              <h2 className="font-display text-2xl font-light">Data Collection</h2>
            </div>
            <div className="space-y-4 text-muted-foreground leading-relaxed relative z-10">
              <p>
                When you sign in, MendSpire uses account information such as your email address and user ID to authenticate you and manage your access to Future UI. The site owner can see registration, sign-in and recorded activity times for account administration.
              </p>
              <p>
                For purchases, MendSpire uses your registered email, order IDs, payer UPI ID, bank name, payment links, payment references, amounts, review history and transaction status to verify payments, email receipts, provide access and handle billing enquiries or refunds.
              </p>
              <p>
                For premium source requests, MendSpire records your account ID, the component and release,
                the time, the action (view or download), and the associated order where available.
                We use these records to manage access, investigate delivery issues and review refund requests.
                The website also reports when it displays the code or starts a download.
                Public component previews and free components do not count as premium source access.
              </p>
            </div>
          </GlassPanel>

          <GlassPanel variant="heavy" className="p-8 md:p-10 relative overflow-hidden group">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-border relative z-10">
              <div className="p-3 rounded-xl glass-mantle text-primary border border-border">
                <Eye size={24} />
              </div>
              <h2 className="font-display text-2xl font-light">Third-Party Services</h2>
            </div>
            <div className="space-y-4 text-muted-foreground leading-relaxed relative z-10">
              <p>
                Future UI uses Supabase for account and order records and Razorpay for payment processing. When you use external services such as GitHub or Discord, their own privacy policies apply.
              </p>
            </div>
          </GlassPanel>

          <GlassPanel variant="heavy" className="p-8 md:p-10 relative overflow-hidden group">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-border relative z-10">
              <div className="p-3 rounded-xl glass-mantle text-primary border border-border">
                <Database size={24} />
              </div>
              <h2 className="font-display text-2xl font-light">Your Rights</h2>
            </div>
            <div className="space-y-4 text-muted-foreground leading-relaxed relative z-10">
              <p>
                To ask about your account information or request a correction or deletion, contact MendSpire. Please do not post private account or payment details in public channels.
              </p>
              <p>
                Email MendSpire at{" "}
                <a className="underline underline-offset-4 break-all" href={"mailto:" + BILLING_EMAIL}>
                  {BILLING_EMAIL}
                </a>.
              </p>
            </div>
          </GlassPanel>
        </div>
      </div>
    </div>
  );
}
