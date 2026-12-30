import { BILLING_EMAIL, MENDSPIRE_URL } from "@/lib/site-config";
import { GlassPanel } from "@/components/ui/glass-panel";
import { RefreshCw } from "lucide-react";

export const metadata = {
  title: "Cancellation and Refund Policy",
  alternates: { canonical: "/refunds" },
};

export default function RefundPolicy() {
  return (
    <div className="w-full relative selection:bg-primary/30 min-h-screen pb-24">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-secondary/10 blur-[120px] rounded-full opacity-50" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-primary/5 blur-[150px] rounded-full opacity-40" />
      </div>

      <main className="mx-auto w-full max-w-[800px] px-6 pt-32 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl glass-mantle text-primary mb-6 ring-1 ring-border">
            <RefreshCw size={32} />
          </div>
          <h1 className="font-display text-4xl md:text-5xl lg:text-6xl tracking-tight mb-6 text-foreground">
            Cancellation and Refund Policy
          </h1>
          <p className="text-xl text-muted-foreground font-light max-w-2xl mx-auto leading-relaxed">
            Future UI is a product of <a href={MENDSPIRE_URL} className="text-foreground underline underline-offset-4">MendSpire</a>.
            MendSpire is the billing entity for Future UI.
          </p>
        </div>
        <GlassPanel variant="heavy" className="space-y-6 p-8 md:p-10 leading-relaxed text-muted-foreground">
        <h2 className="text-2xl text-foreground">Free components</h2>
        <p>Free components require no payment or subscription. There is no charge to refund and no subscription to cancel.</p>
        <h2 className="text-2xl text-foreground">Purchases and cancellation</h2>
        <p>Individual components and yearly passes are one-time purchases. Requesting payment instructions does not charge your account. There is no automatic renewal or cancellation fee. You can leave checkout before paying. A yearly pass expires after one year. We do not normally prorate unused time.</p>
        <h2 className="text-2xl text-foreground">Accidental purchases</h2>
        <p>Contact us within seven calendar days of payment for a full refund if you have not viewed or downloaded the premium source covered by that purchase. For a yearly pass this applies to all source accessed through that pass. Trying a public preview does not count.</p>
        <p>We review source access records and investigate interrupted deliveries. Once you have accessed working premium source, a change of mind, lack of technical experience or an unsupported setup disclosed before purchase normally does not qualify for a voluntary refund.</p>
        <h2 className="text-2xl text-foreground">Billing and product support</h2>
        <p>We refund verified duplicate payments and return any amount charged in excess. If payment succeeds but access fails, contact us so we can restore access or issue a refund.</p>
        <p>Try the interactive preview before buying. If a component behaves differently in your project or fails to work, tell us what happened and include your framework version and error message. We will help troubleshoot and provide a fix or refund where appropriate.</p>
        <p>The seven-day window and access restrictions apply only to voluntary refunds for accidental purchases. They do not limit your statutory rights or any remedy required by law.</p>
        <h2 className="text-2xl text-foreground">How to request help</h2>
        <p>
          Email MendSpire at{" "}
          <a className="text-foreground underline underline-offset-4 break-all" href={"mailto:" + BILLING_EMAIL}>
            {BILLING_EMAIL}
          </a>. Include the transaction date and order reference if available.
          Never send a password, PIN, OTP or full card number.
        </p>
        <p>We acknowledge requests within 48 hours and aim to complete our review within three business days. We initiate approved refunds within two business days to the original payment method. Allow approximately 8–12 additional working days for Razorpay and bank processing. Actual timing can vary.</p>
      </GlassPanel>
      </main>
    </div>
  );
}
