import type { Metadata } from 'next';
import Link from 'next/link';
import { NextAvailable } from '@/components/slots/next-available';
import { specialtyDetails } from '@/components/slots/specialty';
import { buttonStyles } from '@/components/ui/button';

// SSG: built once. The live times are fetched in the browser by <NextAvailable>.
export const dynamic = 'force-static';

export const metadata: Metadata = { alternates: { canonical: '/' } };

const steps = [
  { title: 'Pick a time', text: 'Search the timetable by clinician, specialty or place.' },
  { title: 'Say why you are coming', text: 'A short reason helps the clinician prepare. Only clinic staff see it.' },
  { title: 'Get confirmation', text: 'The clinic reviews your request. Its status updates under My appointments.' },
];

const beforeYouCome = [
  'Arrive five minutes early and bring your student card.',
  'Bring any medicines you take, or a photo of the packaging.',
  'Cancel online if you cannot make it, so another student can have the time.',
];

export default function HomePage() {
  return (
    <>
      <section className="bg-white">
        <div className="shell grid gap-10 py-12 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-16 lg:py-20">
          <div>
            <h1 className="text-5xl leading-[1.05] font-bold tracking-tight sm:text-6xl">
              See a campus clinician at a time that suits you
            </h1>
            <p className="mt-6 max-w-lg text-lg text-muted">
              Book doctors, dentists, counsellors and specialists on campus. Choose an open slot, send your
              request and follow it online.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/resources" className={buttonStyles()}>
                Find a clinic slot
              </Link>
              <Link href="/dashboard" className={buttonStyles({ variant: 'secondary' })}>
                My appointments
              </Link>
            </div>
          </div>
          <NextAvailable />
        </div>
      </section>

      <section aria-labelledby="specialties" className="shell py-14 lg:py-20">
        <h2 id="specialties" className="text-3xl font-bold tracking-tight">
          What do you need help with?
        </h2>
        <ul className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(specialtyDetails).map(([specialty, { icon: Icon, summary }]) => (
            <li key={specialty}>
              <Link
                href={`/resources?specialty=${encodeURIComponent(specialty)}`}
                prefetch={false}
                className="panel flex h-full gap-4 p-5 transition-colors hover:border-pine-600"
              >
                <Icon aria-hidden className="mt-0.5 size-6 shrink-0 text-pine-600" />
                <span>
                  <span className="block font-semibold">{specialty}</span>
                  <span className="block text-sm text-muted">{summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-white">
        <div className="shell grid gap-12 py-14 lg:grid-cols-[1.6fr_1fr] lg:gap-20 lg:py-20">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">How booking works</h2>
            <ol className="mt-7 grid gap-7">
              {steps.map(({ title, text }, index) => (
                <li key={title} className="flex gap-5">
                  <span
                    aria-hidden
                    className="grid size-10 shrink-0 place-items-center rounded-full bg-pine-100 font-display text-lg font-bold text-pine-900"
                  >
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold">{title}</h3>
                    <p className="text-muted">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Before you come</h2>
            <ul className="mt-7 grid list-disc gap-3 pl-5 marker:text-pine-600">
              {beforeYouCome.map((tip) => (
                <li key={tip}>{tip}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
