import { pageSelection, togglePage } from '../lib/pageSelection'

/**
 * The box in the head of a table: ticks every row on the shown page that can be ticked, or unticks them. It shows a
 * dash while only some are ticked, and is disabled where the page has nothing to tick.
 */
export function SelectPageBox<T>({
  selected,
  onPage,
  onChange,
  label,
  emptyLabel,
}: {
  selected: T[]
  /** The rows of the shown page that can be ticked. */
  onPage: T[]
  onChange: (next: T[]) => void
  label: string
  /** Why there is nothing to tick, as the tooltip of the disabled box. */
  emptyLabel: string
}) {
  const state = pageSelection(selected, onPage)
  const text = onPage.length === 0 ? emptyLabel : label
  return (
    <input
      type="checkbox"
      className="form-check-input"
      // A checkbox has no attribute for the dash, only the property.
      ref={(box) => {
        if (box) box.indeterminate = state === 'some'
      }}
      aria-label={text}
      title={text}
      disabled={onPage.length === 0}
      checked={state === 'all'}
      onChange={() => onChange(togglePage(selected, onPage))}
    />
  )
}
