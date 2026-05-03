/**
 * Hit detection for both drum pads and piano keys.
 *
 * A "hit" fires when a fingertip moves downward past HIT_THRESHOLD px/frame.
 * The tracker stays "disarmed" until the finger lifts back up past REARM_THRESHOLD.
 */

export const HIT_THRESHOLD = 7        // px/frame down → drum strike
export const PIANO_HIT_THRESHOLD = HIT_THRESHOLD * 0.6  // lighter touch for piano
export const REARM_THRESHOLD = 3      // px/frame up → re-arm

export interface FingerTracker {
  prevY: number | null
  armed: boolean
}

export function createTrackers(): Record<string, FingerTracker> {
  const trackers: Record<string, FingerTracker> = {}
  ;['L', 'R'].forEach((hand) => {
    for (let fi = 0; fi < 5; fi++) {
      trackers[hand + fi] = { prevY: null, armed: true }
    }
  })
  return trackers
}

export function updateTracker(
  tracker: FingerTracker,
  screenY: number,
): number {
  const deltaY =
    tracker.prevY !== null ? screenY - tracker.prevY : 0
  tracker.prevY = screenY
  if (deltaY < -REARM_THRESHOLD) {
    tracker.armed = true
  }
  return deltaY
}

export function checkDrumHit(
  pad: Element,
  screenX: number,
  screenY: number,
  deltaY: number,
  tracker: FingerTracker,
): boolean {
  const r = pad.getBoundingClientRect()
  const inside =
    screenX >= r.left &&
    screenX <= r.right &&
    screenY >= r.top &&
    screenY <= r.bottom

  if (inside && tracker.armed && deltaY > HIT_THRESHOLD) {
    tracker.armed = false
    return true
  }
  return false
}

export function checkPianoHit(
  key: Element,
  screenX: number,
  screenY: number,
  deltaY: number,
  tracker: FingerTracker,
): boolean {
  const r = key.getBoundingClientRect()
  const inside =
    screenX >= r.left &&
    screenX <= r.right &&
    screenY >= r.top &&
    screenY <= r.bottom

  if (inside && tracker.armed && deltaY > PIANO_HIT_THRESHOLD) {
    tracker.armed = false
    return true
  }
  return false
}
