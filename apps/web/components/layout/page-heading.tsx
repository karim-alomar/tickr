export function PageHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="grid gap-2">
      <h1 className="text-[28px] font-bold md:text-[34px]">{title}</h1>
      <p className="max-w-[60ch] text-ink-2">{description}</p>
    </div>
  );
}
