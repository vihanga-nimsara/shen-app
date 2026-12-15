import ContextMeterBase from '../bits/ContextMeter'

export interface MeterItem {
  label: string
  value: number
  tone?: 'violet' | 'green' | 'amber' | 'blue'
}

const TONE: Record<NonNullable<MeterItem['tone']>, string> = {
  violet: '#8b5cf6',
  green: '#3ac06a',
  amber: '#e6a23c',
  blue: '#58a6ff'
}

/**
 * React Bits ContextMeter, wired to how much a person has saved in Shen. The
 * exact dial, expansion and hover states are untouched; only the item scale
 * and copy change from tokens to saved items.
 */
export function ContextMeter({
  items,
  title,
  note,
  width = '100%'
}: {
  items: MeterItem[]
  title?: string
  note?: string
  width?: number | string
}) {
  const total = items.reduce((sum, item) => sum + Math.max(0, item.value), 0)

  return (
    <div className="context-meter-wrap">
      <ContextMeterBase
        title={title ?? 'Saved in Shen'}
        items={items.map((item) => ({
          label: item.label,
          tokens: Math.max(0, item.value),
          color: TONE[item.tone ?? 'violet']
        }))}
        limit={Math.max(1, total)}
        width={typeof width === 'number' ? width : 640}
        radius={5}
        duration={360}
        unit="items"
        compactLabel={`${total.toLocaleString('en-US')} saved`}
        dialLabel={total.toLocaleString('en-US')}
        totalLabel={`${total.toLocaleString('en-US')} saved`}
        footerLabel="Total"
        footerValue={`${total.toLocaleString('en-US')} items`}
        defaultOpen
        showRemaining
      />
      {note ? <div className="context-meter-note">{note}</div> : null}
    </div>
  )
}

export default ContextMeter
