export default function MemberStack({ count }: { count: number }) {
  const avatars = ["/assets/ba5c1.png", "/assets/f269c.png", "/assets/ae714.png"];
  return (
    <div className="flex flex-col items-end gap-2">
      <p className="font-semibold">Гишүүд, төгсөгчид</p>
      <div className="flex items-center">
        {avatars.map((a) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={a} src={a} alt="" className="-ml-2 size-8 rounded-full border-2 border-white object-cover first:ml-0" />
        ))}
        <span className="ml-2 text-sm text-mute">+{count - 3}</span>
      </div>
    </div>
  );
}
