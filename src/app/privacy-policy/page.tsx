import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/chrome";

export const metadata: Metadata = {
  title: "Privacy Policy — Vyantric",
  description: "How PT Vyantric Teknologi Siber collects, uses, and protects information submitted through our website.",
};

const sections = [
  {
    title: "1. Information We Collect",
    body: "When you submit a Cyber Resilience Assessment request or contact PT Vyantric Teknologi Siber, we collect business contact details you voluntarily provide — including your name, business email address, phone number, company name, job title, and high-level security environment information (such as endpoint range, site count, industry, and assessment scope).",
  },
  {
    title: "2. How We Use Your Information",
    body: "We use the submitted information solely to evaluate your request, prepare an indicative service recommendation, coordinate a discovery call, and communicate with you regarding Vyantric Managed Security Services. We do not sell, rent, or trade your personal or organizational data to third parties.",
  },
  {
    title: "3. Data Protection & Retention",
    body: "Submitted assessment records are stored with strict access controls and encrypted in transit. We retain assessment submissions only for as long as necessary to respond to your inquiry, fulfill contractual obligations, or comply with applicable Indonesian data protection laws (UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi / PDP Law).",
  },
  {
    title: "4. Your Rights & Contact",
    body: "You may request access to, correction of, or deletion of your submitted contact information at any time by contacting our team at alex@vyantric.com or +62 812 9655 6868.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <Navbar />
      <main className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-24">
        <span className="chip">LEGAL · PRIVACY POLICY</span>
        <h1 className="text-gradient mt-5 pb-1 text-3xl font-semibold tracking-tight sm:text-4xl">Privacy Policy</h1>
        <p className="mt-3 text-sm text-ink-3">Effective date: January 2026 · PT Vyantric Teknologi Siber</p>

        <div className="surface surface-flat mt-10 space-y-8 p-7 sm:p-10">
          {sections.map((s) => (
            <section key={s.title}>
              <h2 className="text-base font-medium text-ink">{s.title}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-ink-2">{s.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-ghost btn-sm">
            ← Back to home
          </Link>
          <Link href="/terms-of-use" className="btn btn-ghost btn-sm">
            Terms of Use
          </Link>
        </div>
      </main>
    </div>
  );
}
