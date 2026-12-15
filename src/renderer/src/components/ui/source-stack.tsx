import SourceStackBase from '../bits/SourceStack'

export interface StackMember {
  src?: string | null
  label: string
  note?: string
  fallback?: string
}

/**
 * React Bits SourceStack, wired to the people in the voice channel. The exact
 * component keeps its overlapping marks, expanding panel and keyboard model;
 * only the sources and the 5px app radius change.
 */
export function SourceStack({
  items,
  label = 'in voice',
  width = 236
}: {
  items: StackMember[]
  label?: string
  width?: number
}) {
  const sources = items.map((item) => ({
    publisher: item.label,
    title: item.note ?? 'Listening with Shen',
    href: '#',
    excerpt: item.note ?? 'In the voice channel',
    color: '#8b5cf6',
    icon: item.src ? (
      <img src={item.src} alt="" className="size-full rounded-full object-cover" />
    ) : (
      <span className="text-xs font-semibold text-white">
        {item.fallback ?? item.label.slice(0, 1).toUpperCase()}
      </span>
    )
  }))

  return (
    <SourceStackBase
      sources={sources}
      label={label}
      width={width}
      iconSize={28}
      radius={5}
      duration={340}
      showExcerpt={false}
      newTab={false}
    />
  )
}

export default SourceStack
