/** Every point sinks you this many metres, so a perfect 700 is 7,000 m. */
export const SAGAR_METRES_PER_POINT = 10

/** A score as the depth it reaches: 425 is "4,250 m". Apart from the rules so pages can use it without the prompt bank. */
export function sagarDepth(points: number): string {
  return `${(points * SAGAR_METRES_PER_POINT).toLocaleString('en-GB')} m`
}
