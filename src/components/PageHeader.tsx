export default function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="workspace-header">
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </header>
  )
}
