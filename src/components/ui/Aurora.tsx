/**
 * Slowly drifting colour blobs + film grain. It sits BEHIND the app so every frosted-glass panel
 * (backdrop-filter) has something colourful to blur. Pure CSS: no JS runs, so it costs almost nothing.
 * The parent must be `relative`; the layer ignores the mouse.
 */
export default function Aurora() {
  return (
    <div className="aurora" aria-hidden="true">
      <span className="a1" />
      <span className="a2" />
      <span className="a3" />
    </div>
  )
}
