export type TooltipAnchorModality = 'pointer' | 'focus'

/** Keeps a passive tooltip alive across the small trigger-to-surface pointer gap. */
export class AppTooltipInteraction {
  private anchor: HTMLElement | null = null
  private anchorHovered = false
  private anchorFocused = false
  private surfaceHovered = false
  private closeTimer: ReturnType<typeof setTimeout> | null = null
  private escapeSuppression: { target: HTMLElement; pointer: boolean; focus: boolean } | null = null

  constructor(private readonly close: (target: HTMLElement) => void, private readonly closeDelay = 140) {}

  enterAnchor(target: HTMLElement, modality: TooltipAnchorModality): boolean {
    if (this.anchor !== target) {
      this.clearTimer()
      this.anchor = target
      this.anchorHovered = false
      this.anchorFocused = false
      this.surfaceHovered = false
      if (this.escapeSuppression?.target !== target) this.escapeSuppression = null
    }
    if (modality === 'pointer') this.anchorHovered = true
    else this.anchorFocused = true
    this.releaseEscapeSuppressionIfExited()
    this.clearTimer()
    return this.escapeSuppression?.target !== target || !this.escapeSuppression[modality]
  }

  leaveAnchor(target: HTMLElement, modality: TooltipAnchorModality, relatedInsideAnchor = false): void {
    if (target !== this.anchor || relatedInsideAnchor) return
    if (modality === 'pointer') this.anchorHovered = false
    else this.anchorFocused = false
    const suppression = this.escapeSuppression
    if (suppression?.target === target) suppression[modality] = false
    this.releaseEscapeSuppressionIfExited()
    this.scheduleCloseIfOutside()
  }

  enterSurface(target: HTMLElement | null): void {
    if (!target || target !== this.anchor) return
    this.surfaceHovered = true
    this.clearTimer()
  }

  leaveSurface(target: HTMLElement | null): void {
    if (!target || target !== this.anchor) return
    this.surfaceHovered = false
    this.scheduleCloseIfOutside()
  }

  dismissWithEscape(target: HTMLElement): void {
    if (this.anchor !== target) {
      this.clearTimer()
      this.anchor = target
      this.anchorHovered = target.matches(':hover')
      this.anchorFocused = target.matches(':focus') || target.contains(document.activeElement)
      this.surfaceHovered = false
    }
    this.escapeSuppression = {
      target,
      pointer: this.anchorHovered,
      focus: this.anchorFocused,
    }
    this.clearTimer()
  }

  reset(): void {
    this.clearTimer()
    this.anchor = null
    this.anchorHovered = false
    this.anchorFocused = false
    this.surfaceHovered = false
    this.escapeSuppression = null
  }

  private scheduleCloseIfOutside(): void {
    if (!this.anchor || this.anchorHovered || this.anchorFocused || this.surfaceHovered) return
    const target = this.anchor
    this.clearTimer()
    this.closeTimer = setTimeout(() => {
      this.closeTimer = null
      if (this.anchor !== target || this.anchorHovered || this.anchorFocused || this.surfaceHovered) return
      this.reset()
      this.close(target)
    }, this.closeDelay)
  }

  private releaseEscapeSuppressionIfExited(): void {
    const suppression = this.escapeSuppression
    if (!suppression || suppression.target !== this.anchor) return
    if (!suppression.pointer && !suppression.focus) {
      this.escapeSuppression = null
    }
  }

  private clearTimer(): void {
    if (this.closeTimer === null) return
    clearTimeout(this.closeTimer)
    this.closeTimer = null
  }
}
