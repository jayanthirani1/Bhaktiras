/**
 * How deep a dive goes and which loka that is. Apart from the rules so pages
 * can use it without the prompt bank.
 */

/** Every point sinks you this many metres, so a perfect 700 is 7,000 m. */
export const SAGAR_METRES_PER_POINT = 10

/** Fourteen lokas of 500 m fill the 7,000 m exactly, which leaves Akshardham for a perfect dive. */
export const SAGAR_METRES_PER_LOKA = 500

export type SagarLoka = {
  name: string
  /** Where it begins, in metres. */
  from: number
  /** Shown when a dive first reaches it. */
  line: string
}

/**
 * The fourteen lokas from the lowest to the highest, then Akshardham, which is
 * beyond them and not one of the fourteen. Going deeper into the sagar is going
 * higher through the lokas. The lines follow Shreemad Bhagvat 5.24 for the seven
 * below the earth.
 */
export const SAGAR_LOKAS: SagarLoka[] = [
  { name: 'Patal', line: 'Home of the great nagas, led by Vasuki.' },
  { name: 'Rasatal', line: 'Where the daityas and danavs hide from Indra.' },
  { name: 'Mahatal', line: 'Home of Kadru’s many-hooded serpents.' },
  { name: 'Talatal', line: 'The realm of Maya Danav, the great builder.' },
  { name: 'Sutal', line: 'Given to Bali Raja, with Vaman Bhagvan at his door.' },
  { name: 'Vital', line: 'Where Shiv stays as Hatakeshwar.' },
  { name: 'Atal', line: 'The realm of Bal, son of Maya Danav.' },
  { name: 'Bhulok', line: 'The earth, our own world.' },
  { name: 'Bhuvarlok', line: 'Between the earth and Swarg.' },
  { name: 'Swarglok', line: 'The realm of Indra and the devtas.' },
  { name: 'Maharlok', line: 'Home of Bhrugu and the great rushis.' },
  { name: 'Janalok', line: 'Home of the Sanakadik.' },
  { name: 'Tapolok', line: 'The world of tapas.' },
  { name: 'Satyalok', line: 'Brahma’s own world, the highest of the fourteen.' },
  { name: 'Akshardham', line: 'Beyond all fourteen lokas, where Purshottam Narayan resides.' }
].map((loka, i) => ({ ...loka, from: i * SAGAR_METRES_PER_LOKA }))

/** The loka at a depth in metres. */
export function sagarLoka(metres: number): SagarLoka {
  const at = Math.floor(metres / SAGAR_METRES_PER_LOKA)
  return SAGAR_LOKAS[Math.min(SAGAR_LOKAS.length - 1, Math.max(0, at))]!
}

/** A score as the depth it reaches: 425 is "4,250 m". */
export function sagarDepth(points: number): string {
  return `${(points * SAGAR_METRES_PER_POINT).toLocaleString('en-GB')} m`
}
