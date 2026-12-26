import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, CheckCircle2, CircleAlert, ExternalLink, KeyRound, LockKeyhole, RefreshCw, ShieldCheck } from "lucide-react";
import { checkPayPalConnection } from "@/lib/paypal";
import Brand from "@/components/brand";
import FooterLegal from "@/components/footer-legal";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Connect PayPal — Megasoftwear", description: "A secure guide to connecting PayPal to your Megasoftwear store." };

export default async function PayPalSetupPage() {
  const hasClientId = Boolean((process.env.PAYPAL_CLIENT_ID || process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || "").trim());
  const hasSecret = Boolean((process.env.PAYPAL_CLIENT_SECRET || "").trim());
  const mode = process.env.PAYPAL_ENV?.toLowerCase().trim() === "live" ? "live" : "sandbox";
  const connection = await checkPayPalConnection();

  return (
    <div className="setup-page">
      <header className="checkout-header"><div className="checkout-header-inner shell"><Brand /><span className="checkout-header-secure"><LockKeyhole size={15} /> STORE SETUP</span><a className="checkout-back-link" href="/"><ArrowLeft size={16} /> Back to store</a></div></header>
      <main className="setup-main shell">
        <div className="setup-breadcrumb"><a href="/">Store</a><span>/</span><strong>PayPal setup</strong></div>
        <div className="setup-heading"><div><div className="section-kicker"><span /> LET’S GET YOU CONNECTED</div><h1>Connect your PayPal<span>.</span></h1><p>Follow these simple steps to receive payments in your own PayPal account.</p></div><span className="setup-paypal-logo"><i>Pay</i><i>Pal</i></span></div>
        <div className="setup-grid">
          <div className="setup-steps">
            <section className="setup-step"><span className="setup-step-number">01</span><div><h2>Open the PayPal Developer Dashboard</h2><p>Sign in with the PayPal account you want to receive payments. A PayPal Business account is required to create a live app.</p><a className="setup-external" href="https://developer.paypal.com/dashboard/" target="_blank" rel="noopener noreferrer">Open PayPal Developer <ArrowUpRight size={15} /></a></div></section>
            <section className="setup-step"><span className="setup-step-number">02</span><div><h2>Get your API credentials</h2><p>Go to <strong>Apps &amp; Credentials</strong>, choose <strong>Sandbox</strong> for testing and select <strong>Create App</strong> (or open an existing app). Copy its <strong>Client ID</strong> and <strong>Client Secret</strong>.</p><div className="setup-tip"><KeyRound size={17} /><span>Your PayPal email alone is not enough for this integration. The app credentials connect the checkout to your account.</span></div></div></section>
            <section className="setup-step"><span className="setup-step-number">03</span><div><h2>Add the credentials to your site</h2><p>In your hosting platform’s environment variables or secrets settings, add these three values. For local development, you can use a private <strong>.env.local</strong> file.</p><div className="setup-env-list"><div><code>PAYPAL_CLIENT_ID</code><span>Your PayPal app Client ID</span></div><div><code>PAYPAL_CLIENT_SECRET</code><span>Your PayPal app Secret</span></div><div><code>PAYPAL_ENV</code><span><b>sandbox</b> for testing, <b>live</b> for real payments</span></div></div><p className="setup-security"><ShieldCheck size={16} /> Keep your secret private. Never paste it in chat, commit it to a public repository, or use a <strong>NEXT_PUBLIC_</strong> prefix for the secret.</p></div></section>
            <section className="setup-step"><span className="setup-step-number">04</span><div><h2>Restart and test your checkout</h2><p>Restart or redeploy the app after saving the variables. Use a PayPal sandbox buyer account to test a payment. When you are ready for real payments, replace both credentials with your <strong>Live</strong> app credentials and set <strong>PAYPAL_ENV</strong> to <strong>live</strong>.</p><div className="setup-warning"><CircleAlert size={17} /><span>Products and prices are examples. Configure your actual licenses and delivery before accepting real payments.</span></div><a className="setup-external" href="https://developer.paypal.com/docs/checkout/standard/integrate/" target="_blank" rel="noopener noreferrer">Read PayPal’s official guide <ExternalLink size={14} /></a></div></section>
          </div>
          <aside className="setup-sidebar"><div className="setup-status-card"><div className="setup-status-top"><span className="setup-status-icon"><ShieldCheck size={21} /></span><span className={`setup-status-pill ${connection === "verified" ? "status-verified" : ""}`}>{connection === "verified" ? "VERIFIED" : "SETUP NEEDED"}</span></div><h2>{connection === "verified" ? "Credentials verified" : connection === "failed" ? "Connection could not be verified" : "PayPal is not connected yet"}</h2><p>{connection === "verified" ? "PayPal accepted your API credentials. Complete a test payment before going live." : connection === "failed" ? "Check that your Client ID and Secret match the selected mode, then restart and try again. Network issues can also prevent verification." : "Add your PayPal app credentials to enable the checkout button."}</p><div className="setup-status-rows"><div><span>Client ID</span><strong className={hasClientId ? "status-present" : ""}>{hasClientId ? <><Check size={13} /> Added</> : "Missing"}</strong></div><div><span>Client Secret</span><strong className={hasSecret ? "status-present" : ""}>{hasSecret ? <><Check size={13} /> Added</> : "Missing"}</strong></div><div><span>Environment</span><strong>{mode === "live" ? "Live" : "Sandbox"}</strong></div></div><a className="button button-primary setup-refresh" href="/paypal-setup"><RefreshCw size={15} /> Check connection again</a><small>Only the connection status is shown here, never your credentials.</small></div><div className="setup-help-card"><CheckCircle2 size={19} /><div><strong>Already configured?</strong><p>Return to your cart and try the PayPal button at checkout.</p><a href="/checkout">Go to checkout <ArrowRight size={14} /></a></div></div></aside>
        </div>
      </main>
      <footer className="checkout-footer shell"><span>© {new Date().getFullYear()} Megasoftwear. Made for your big ideas.</span><span><LockKeyhole size={14} /> Your secret stays on the server</span><FooterLegal /></footer>
    </div>
  );
}
