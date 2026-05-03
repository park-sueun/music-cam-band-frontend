const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

function noteFrequency(note: string, octave: number): number {
  const semitone = NOTE_NAMES.indexOf(note)
  return 440 * Math.pow(2, (semitone - 9 + (octave - 4) * 12) / 12)
}

export function playPianoNote(
  ctx: AudioContext,
  note: string,
  octave: number,
): void {
  const freq = noteFrequency(note, octave)
  const now = ctx.currentTime

  const osc1 = ctx.createOscillator()
  const osc2 = ctx.createOscillator()
  const gain = ctx.createGain()
  const gain2 = ctx.createGain()

  osc1.type = 'triangle'
  osc1.frequency.value = freq
  osc2.type = 'sine'
  osc2.frequency.value = freq * 2
  gain2.gain.value = 0.2

  osc1.connect(gain)
  osc2.connect(gain2)
  gain2.connect(gain)
  gain.connect(ctx.destination)

  // ADSR envelope
  gain.gain.setValueAtTime(0.5, now)
  gain.gain.setValueAtTime(0.3, now + 0.1)
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.5)

  osc1.start(now)
  osc1.stop(now + 1.5)
  osc2.start(now)
  osc2.stop(now + 1.5)
}
