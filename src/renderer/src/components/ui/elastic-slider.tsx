import { formatDuration } from '../../api'
import ElasticSliderBase from '../bits/ElasticSlider'

/**
 * React Bits ElasticSlider, wired to the dock seek bar. Drag stretching,
 * rubber-band overshoot, elasticity and the floating value bubble are the
 * original component's; only width/colour come from the app theme.
 */
export function ElasticSlider({
  value,
  max,
  onChange,
  disabled,
  label = 'Seek'
}: {
  value: number
  max: number
  onChange: (value: number) => void
  disabled?: boolean
  label?: string
}) {
  return (
    <ElasticSliderBase
      className="dock-elastic"
      value={Math.min(value, Math.max(0, max))}
      startingValue={0}
      maxValue={Math.max(0, max)}
      onChange={onChange}
      onChangeEnd={() => {}}
      fillFrom={0}
      style={{}}
      valuePosition="bubble"
      thumb
      thickness={5}
      activeThickness={10}
      radius={999}
      maxStretch={48}
      bounce={0.55}
      leftIcon={null as unknown as undefined}
      rightIcon={null as unknown as undefined}
      disabled={disabled}
      ariaLabel={label}
      formatValue={(next: number) => formatDuration(next)}
      trackColor="color-mix(in srgb, currentColor 16%, transparent)"
      rangeColor="#8b5cf6"
      thumbColor="#ffffff"
    />
  )
}

export default ElasticSlider
