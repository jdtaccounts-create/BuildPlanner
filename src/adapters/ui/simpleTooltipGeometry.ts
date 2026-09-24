import { createDcTooltipGeometry } from '@dofus-companion/ui'

/** Host scope, not a material certification or a migration of every title.
 * Match the actual trigger only: never inherit eligibility from a whole panel.
 * 30 template source sites; repeated instances and simple/rich branches vary.
 */
export const SIMPLE_TOOLTIP_GEOMETRY_SOURCES = [
  '.overview-stats-card .overview-stat-row',
  '.stat-board-group .stat-board-row',
  '.characteristic-allocation .allocation-row',
  '.characteristic-allocation .allocation-input',
  '.characteristic-allocation .allocation-quick-actions-trigger',
  '.quick-exotic-panel .quick-exotic-toggle',
  '.active-build-tags-panel .dc-active-build-tag-control',
  '.character-controls .build-condition-alert',
  '.condition-issues-dialog .condition-issues-dialog-close',
  '.class-picker .class-choice',
  '.build-header-actions .dc-quasar-action-adapter',
  '.build-library-head-actions .dc-quasar-action-adapter',
  '.build-library-filters .dc-library-tag-control',
  '.build-library-filters .dc-library-budget-control',
  '.build-library-filters .build-library-filter-reset',
  '.saved-build-actions .saved-build-menu-trigger',
  '.search-choice-workspace .search-choice-close',
  '.search-choice-workspace .characteristic-field-button',
  '.search-choice-workspace .search-quick-type',
  '.search-choice-workspace .search-level-range',
  '.search-choice-workspace .search-reset-filters',
  '.search-rich-card .search-rich-card__information',
  '.search-rich-card .item-spell-modifier__spell-icon',
] as const

/** Bounded anchors whose covered simple tooltip is an independent surface.
 * Keep this narrower than the geometry allowlist: Search workspace, dialogs,
 * conditions alerts, and other deferred surfaces retain their current radius.
 */
export const ENVELOPE_RADIUS_TOOLTIP_SOURCES = [
  '.overview-stats-card .overview-stat-row',
  '.stat-board-group .stat-board-row',
  '.characteristic-allocation .allocation-row',
  '.characteristic-allocation .allocation-input',
  '.characteristic-allocation .allocation-quick-actions-trigger',
  '.active-build-tags-panel .dc-active-build-tag-control',
  '.class-picker .class-choice',
  '.build-header-actions .dc-quasar-action-adapter',
  '.build-library-head-actions .dc-quasar-action-adapter',
  '.build-library-filters .dc-library-tag-control',
  '.build-library-filters .dc-library-budget-control',
  '.build-library-filters .build-library-filter-reset',
  '.saved-build-actions .saved-build-menu-trigger',
  '.search-rich-card .search-rich-card__information',
  '.search-rich-card .item-spell-modifier__spell-icon',
] as const

export function usesEnvelopeRadiusTooltip(target: HTMLElement): boolean {
  return ENVELOPE_RADIUS_TOOLTIP_SOURCES.some(selector => target.matches(selector))
}

export function usesSimpleTooltipGeometry(target: HTMLElement, text: string): boolean {
  // Keep the historical structured branch even inside an eligible stat panel.
  return !text.includes('\n') && SIMPLE_TOOLTIP_GEOMETRY_SOURCES.some(selector => target.matches(selector))
}

/** One open, eligible tooltip. The package alone measures/snaps/positions;
 * BuildPlanner owns refresh notifications and dismisses an unavailable box.
 */
export function startSimpleTooltipGeometry(
  tooltip: HTMLElement,
  anchor: HTMLElement,
  callbacks: { contentChanged(): void; unavailable(): void },
): { refresh(): void; destroy(): void } {
  const geometry = createDcTooltipGeometry(tooltip)
  const doc = tooltip.ownerDocument
  const view = doc.defaultView!
  const originalVisibility = tooltip.style.visibility
  tooltip.style.visibility = 'hidden'
  let disposed = false, frame = 0, revision = 0

  const available = () => anchor.isConnected && tooltip.isConnected
    && !anchor.closest('[inert], [hidden]') && anchor.getClientRects().length > 0
    && view.getComputedStyle(anchor).visibility !== 'hidden'

  async function update() {
    const current = ++revision
    if (!available()) { callbacks.unavailable(); return }
    // Existing application viewport safety margin, NOT a menu inset/token.
    const gap = 8
    const result = await geometry.update(anchor, {
      left: gap, top: gap, right: view.innerWidth - gap, bottom: view.innerHeight - gap,
    })
    if (disposed || current !== revision) return
    if (!result || !available()) { callbacks.unavailable(); return }
    tooltip.style.visibility = originalVisibility
  }

  function refresh() {
    if (disposed || frame) return
    frame = view.requestAnimationFrame(() => { frame = 0; void update() })
  }

  const resize = new ResizeObserver(refresh)
  resize.observe(tooltip)
  // Ancestor size changes can move the anchor without changing its own size.
  for (let node: HTMLElement | null = anchor; node; node = node.parentElement) resize.observe(node)
  const mutations = new MutationObserver(records => {
    if (disposed) return
    if (!available()) { callbacks.unavailable(); return }
    if (records.some(record => record.target === anchor && record.type === 'attributes')) {
      callbacks.contentChanged()
      if (disposed) return
    }
    // Ignore renderer/style writes. Content/layout and ancestor visibility can
    // invalidate an open tooltip; no observation exists when it is closed.
    if (records.some(record => record.type !== 'attributes'
      || (record.target instanceof Element && record.target.contains(anchor)))) refresh()
  })
  mutations.observe(doc.documentElement, {
    subtree: true, childList: true, characterData: true, attributes: true,
    attributeFilter: ['title', 'data-app-tooltip', 'data-app-tooltip-icon', 'class', 'hidden', 'inert', 'data-theme'],
  })
  view.addEventListener('resize', refresh)
  doc.addEventListener('scroll', refresh, true)
  doc.fonts?.addEventListener('loadingdone', refresh)
  refresh()
  return {
    refresh,
    destroy() {
      if (disposed) return
      disposed = true
      revision += 1
      view.cancelAnimationFrame(frame)
      resize.disconnect()
      mutations.disconnect()
      view.removeEventListener('resize', refresh)
      doc.removeEventListener('scroll', refresh, true)
      doc.fonts?.removeEventListener('loadingdone', refresh)
      geometry.destroy()
      tooltip.style.visibility = originalVisibility
    },
  }
}
