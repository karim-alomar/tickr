export function PageHeading({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="grid gap-2">
      <h1 className="text-3xl font-bold md:text-4xl">{title}</h1>
      {description && <p className="max-w-prose text-ink-2">{description}</p>}
    </div>
  );
}
