import Link from "next/link";

// SSG: the page is the same for everyone, so it is built once.
export const dynamic = "force-static";

const steps = [
  ["Find a slot", "Search by clinic or doctor and see which times are open."],
  ["Book it", "Log in with your student account and reserve the slot. Each slot takes one student."],
  ["Follow the status", "Your appointment starts as pending. Staff confirm it, then mark it completed after your visit."],
];

export default function HomePage() {
  return (
    <>
      <section className="bg-brand text-white">
        <div className="shell py-16 sm:py-24">
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">Book your clinic appointment online</h1>
          <p className="mt-5 max-w-xl text-lg text-white/90">
            ClinicSlot shows students every open clinic time, from general medicine to counselling, and lets them reserve one.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/resources" className="btn bg-white text-brand-dark hover:bg-brand-soft">Browse clinic slots</Link>
            <Link href="/login" className="btn border border-white/60 text-white hover:bg-brand-dark">Log in</Link>
          </div>
        </div>
      </section>
      <section className="shell py-14" aria-labelledby="how-heading">
        <h2 id="how-heading" className="text-2xl font-bold tracking-tight">How booking works</h2>
        <ol className="mt-6 grid gap-8 sm:grid-cols-3">
          {steps.map(([title, text], index) => (
            <li key={title} className="border-t-2 border-brand pt-4">
              <h3 className="text-lg font-semibold">{index + 1}. {title}</h3>
              <p className="mt-1 text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
