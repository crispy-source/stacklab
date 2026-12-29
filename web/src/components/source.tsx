import type { ComponentProps } from "react"
import type { Source } from "../../../content/exams/sources"

export function sourceLabel(source?: Source) {
  if (!source) return ""
  if (source.kind === "original") return "Original STACKLAB"
  const type = source.kind === "adapted" ? "Adaptat" : "Autentic"
  return [type, source.short + " " + source.year, "ex. " + source.number].join(" · ")
}

const isWebLink = (link: string) => /^https?:\/\//i.test(link)

function ExternalLink({ href, children, ...props }: ComponentProps<"a"> & { href: string }) {
  if (!isWebLink(href)) return <span>{children}</span>
  return (
    <a {...props} href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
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
      <ExternalLink href={source.url} title={detail} aria-label={label + archive + " · " + detail}>
        {label}
        {archive} ↗
      </ExternalLink>
      {"key" in source && <ExternalLink href={source.key}>Barem ↗</ExternalLink>}
    </div>
  )
}
