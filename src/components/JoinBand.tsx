import Link from "next/link";
import { getDict } from "@/i18n/server";
import Split from "./motion/Split";

/** Community CTA on a dark band with an outlined card in the middle. */
export default async function JoinBand() {
  const t = (await getDict()).join;
  return (
    <section className="relative mx-2 overflow-hidden rounded-[32px] bg-[radial-gradient(120%_90%_at_50%_0%,#3f3f46_0%,#18181b_45%,#000_100%)] px-5 py-20 text-white sm:px-6 md:mx-4 md:rounded-[40px] md:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:radial-gradient(circle_at_center,#fff_1.5px,transparent_2px)] [background-size:26px_26px]" />
      <div className="glass-plain relative z-10 mx-auto max-w-[600px] rounded-[28px] px-5 py-10 text-center sm:px-10 md:py-12">
        <p className="text-sm font-bold text-white/75 md:text-base">{t.kicker}</p>
        <Split as="h2" className="mt-3 font-display text-[clamp(32px,4.6vw,56px)] font-black leading-[1.04]">{t.title}</Split>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-white/85 md:text-lg">{t.lead}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/sign-up" className="btn-white h-12 rounded-full px-6 text-[15px]">{t.signUp}</Link>
          <Link href="/clubs" className="btn-glass h-12 rounded-full px-6 text-[15px]">{t.browse}</Link>
        </div>
      </div>
    </section>
  );
}
