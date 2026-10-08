import { Logo } from "./Header";

const socials = [
  ["X", "/assets/85e51.svg"],
  ["Instagram", "/assets/ac87a.svg"],
  ["YouTube", "/assets/8679b.svg"],
  ["LinkedIn", "/assets/5b135.svg"],
];

export default function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-8 md:px-[100px]">
        <Logo className="!text-[32px]" />
        <ul className="flex gap-4">
          {socials.map(([label, src]) => (
            <li key={label}>
              <a href="#" aria-label={label} className="block transition-opacity hover:opacity-60">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" width={24} height={24} />
              </a>
            </li>
          ))}
        </ul>
        <p className="text-sm text-mute">© 2026 Club · Их сургуулийн оюутны клубууд</p>
      </div>
    </footer>
  );
}
