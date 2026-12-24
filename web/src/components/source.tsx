import type { Source } from "../../../content/exams/sources"

export function sourceLabel(source?: Source) {
  if (!source) return ""
  if (source.kind === "original") return "Original STACKLAB"
  const type = source.kind === "adapted" ? "Adaptat" : "Autentic"
  return [type, source.short + " " + source.year, "ex. " + source.number].join(" · ")
}

export function Provenance({ source }: { source?: Source }) {
  if (!source) return null
  const label = sourceLabel(source)
  if (source.kind === "original") return <div className="cardSource">{label}</div>
  const detail = [source.institution, source.exam, source.session, source.year, "ex. " + source.number].join(
    " · ",
  )
  const archive = "archive" in source ? " (ZIP)" : ""
  return (
    <div className="cardSource">
      <a
        href={source.url}
        title={detail}
        aria-label={label + archive + " · " + detail}
        target="_blank"
        rel="noopener noreferrer"
      >
        {label}
        {archive} ↗
      </a>
      {"key" in source && (
        <a href={source.key} target="_blank" rel="noopener noreferrer">
          Barem ↗
        </a>
      )}
    </div>
  )
}
