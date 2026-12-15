import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  ClipboardPlus,
  Link2,
  Radio,
  Banknote,
  QrCode,
  Smartphone,
  Workflow,
  LayoutDashboard,
} from 'lucide-react';
import { Navbar } from '@/components/marketing/Navbar';
import { Footer } from '@/components/marketing/Footer';
import { TrackingPreview } from '@/components/marketing/TrackingPreview';
import { RevealSection } from '@/components/marketing/RevealSection';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { APP_NAME, ROUTES } from '@/constants/app.constants';
import { LANDING_COPY, MARKETING_NAV_COPY } from '@/constants/marketing.constants';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: LANDING_COPY.META_TITLE,
  description: LANDING_COPY.META_DESCRIPTION,
  openGraph: {
    title: LANDING_COPY.META_TITLE,
    description: LANDING_COPY.META_DESCRIPTION,
    siteName: APP_NAME,
    type: 'website',
  },
};

const HOW_ICONS = [ClipboardPlus, Link2, Radio];
const FEATURE_ICONS = [Workflow, QrCode, Banknote, Smartphone, LayoutDashboard];

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <Navbar />
      <main>
        <RevealSection className="px-4 py-16 sm:px-6 md:py-24">
          <div className="mx-auto grid w-full max-w-[1200px] min-w-0 items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="min-w-0 space-y-7">
              <div className="space-y-5">
                <p className="text-sm font-semibold text-primary-text">
                  {APP_NAME}
                </p>
                <h1 className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                  {LANDING_COPY.HERO_TITLE}
                </h1>
                <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
                  {LANDING_COPY.HERO_DESCRIPTION}
                </p>
              </div>
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <Link
                  href={ROUTES.REGISTER}
                  className={buttonVariants({ variant: 'default', size: 'lg' })}
                >
                  {MARKETING_NAV_COPY.BOOK_DEMO}
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-text hover:underline"
                >
                  {LANDING_COPY.SEE_HOW}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="min-w-0 px-1 sm:px-8 lg:px-0">
              <TrackingPreview />
            </div>
          </div>
        </RevealSection>

        <RevealSection className="bg-muted/60 px-4 py-16 sm:px-6 md:py-24">
          <div className="mx-auto w-full max-w-[1200px]">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {LANDING_COPY.PROBLEM_TITLE}
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {LANDING_COPY.PROBLEMS.map((problem) => (
                <div
                  key={problem}
                  className="min-w-0 border-l-2 border-primary pl-4 text-base leading-7 text-muted-foreground"
                >
                  {problem}
                </div>
              ))}
            </div>
          </div>
        </RevealSection>

        <RevealSection
          id="how-it-works"
          className="scroll-mt-24 px-4 py-16 sm:px-6 md:py-24"
        >
          <div className="mx-auto w-full max-w-[1200px]">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {LANDING_COPY.HOW_TITLE}
            </h2>
            <div className="mt-9 grid gap-5 md:grid-cols-3">
              {LANDING_COPY.HOW_STEPS.map((step, index) => {
                const Icon = HOW_ICONS[index];
                return (
                  <Card key={step.TITLE} className="min-w-0 p-6">
                    <span className="mb-5 flex size-11 items-center justify-center rounded-xl bg-accent text-primary-text">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {index + 1}
                    </p>
                    <h3 className="mt-2 font-heading text-lg font-semibold">
                      {step.TITLE}
                    </h3>
                    <p className="mt-2 text-base leading-6 text-muted-foreground">
                      {step.DESCRIPTION}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </RevealSection>

        <RevealSection className="bg-muted/60 px-4 py-16 sm:px-6 md:py-24">
          <div className="mx-auto flex w-full max-w-[1200px] min-w-0 flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {LANDING_COPY.INDUSTRIES_TITLE}
            </h2>
            <div className="flex min-w-0 flex-wrap gap-2">
              {LANDING_COPY.INDUSTRIES.map((industry) => (
                <span
                  key={industry}
                  className="rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground"
                >
                  {industry}
                </span>
              ))}
            </div>
          </div>
        </RevealSection>

        <RevealSection
          id="features"
          className="scroll-mt-24 px-4 py-16 sm:px-6 md:py-24"
        >
          <div className="mx-auto w-full max-w-[1200px]">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {LANDING_COPY.FEATURES_TITLE}
            </h2>
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {LANDING_COPY.FEATURES.map((feature, index) => {
                const Icon = FEATURE_ICONS[index];
                return (
                  <Card key={feature.TITLE} className="min-w-0 p-6">
                    <Icon className="size-5 text-primary-text" aria-hidden="true" />
                    <h3 className="mt-5 font-heading text-lg font-semibold">
                      {feature.TITLE}
                    </h3>
                    <p className="mt-2 text-base leading-6 text-muted-foreground">
                      {feature.DESCRIPTION}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </RevealSection>

        <RevealSection
          id="faq"
          className="scroll-mt-24 bg-muted/60 px-4 py-16 sm:px-6 md:py-24"
        >
          <div className="mx-auto w-full max-w-[1200px]">
            <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {LANDING_COPY.FAQ_TITLE}
            </h2>
            <div className="mt-8 grid gap-x-12 md:grid-cols-2">
              {LANDING_COPY.FAQ.map((item) => (
                <article key={item.QUESTION} className="border-t border-border py-5">
                  <h3 className="font-heading text-base font-semibold">
                    {item.QUESTION}
                  </h3>
                  <p className="mt-2 text-base leading-6 text-muted-foreground">
                    {item.ANSWER}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </RevealSection>

        <RevealSection className="px-4 py-16 sm:px-6 md:py-24">
          <div className="mx-auto flex w-full max-w-[1200px] min-w-0 flex-col items-start gap-6 rounded-2xl bg-brand-gradient p-6 text-primary-foreground sm:p-10 md:flex-row md:items-center md:justify-between md:p-12">
            <div className="max-w-2xl">
              <h2 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
                {LANDING_COPY.FINAL_TITLE}
              </h2>
              <p className="mt-3 text-base leading-7 text-primary-foreground/85">
                {LANDING_COPY.FINAL_DESCRIPTION}
              </p>
            </div>
            <Link
              href={ROUTES.REGISTER}
              className={cn(
                buttonVariants({ variant: 'default', size: 'lg' }),
                'shrink-0 bg-primary-foreground text-primary hover:bg-primary-foreground/90',
              )}
            >
              {MARKETING_NAV_COPY.BOOK_DEMO}
            </Link>
          </div>
        </RevealSection>
      </main>
      <Footer />
    </div>
  );
}
