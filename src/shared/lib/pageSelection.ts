/** How many of the rows that can be ticked on the shown page are ticked: what the box in the head says. */
export type PageSelection = 'none' | 'some' | 'all'

export function pageSelection<T>(selected: T[], onPage: T[]): PageSelection {
  const ticked = onPage.filter((id) => selected.includes(id)).length
  if (ticked === 0) return 'none'
  return ticked === onPage.length ? 'all' : 'some'
}

/**
 * The selection after a click on the box in the head: the whole page ticked, or - where all of it is ticked
 * already - none of it. What was chosen on other pages stays.
 */
export function togglePage<T>(selected: T[], onPage: T[]): T[] {
  if (pageSelection(selected, onPage) === 'all')
    return selected.filter((id) => !onPage.includes(id))
  return [...selected, ...onPage.filter((id) => !selected.includes(id))]
}
