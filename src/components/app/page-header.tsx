export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[2rem] leading-tight text-ink sm:text-[2.6rem]">{title}</h1>
        {description && <p className="mt-1.5 text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

export function Panel({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`sheet p-5 sm:p-7 ${className}`}>
      {title && <h2 className="mb-5 text-[1.3rem] font-bold tracking-tight">{title}</h2>}
      {children}
    </section>
  );
}

export function EmptyState({ text }: { text: string }) {
  return <p className="rounded border-2 border-dashed border-dash p-10 text-center font-hand text-2xl text-muted-foreground">{text}</p>;
}
