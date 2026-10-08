const icons = [
  ["Facebook", "/assets/2eda7.svg"],
  ["Instagram", "/assets/15404.svg"],
  ["Вэбсайт", "/assets/2075a.svg"],
  ["YouTube", "/assets/889a7.svg"],
];

export default function SocialLinks() {
  return (
    <ul className="flex gap-2">
      {icons.map(([label, src]) => (
        <li key={label}>
          <a href="#" aria-label={label} className="grid size-8 place-items-center rounded-full bg-ink-2 transition-colors hover:bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" width={20} height={20} />
          </a>
        </li>
      ))}
    </ul>
  );
}
