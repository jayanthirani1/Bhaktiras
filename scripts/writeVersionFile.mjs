import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * Gives this build a name, and writes it to public/version.json.
 *
 * The same name is baked into the app (`runtimeConfig.public.buildVersion`), so
 * an app left open can tell that the site has moved on (plugins/keep-fresh.client.ts).
 * It is kept in the environment because Nuxt may evaluate its config more than
 * once in a build: a second, different name would make a build look older than
 * itself.
 */
export function writeVersionFile(rootDir = process.cwd()) {
  process.env.BHAKTIRAS_BUILD_ID ||= Date.now().toString(36)
  const version = process.env.BHAKTIRAS_BUILD_ID
  mkdirSync(resolve(rootDir, 'public'), { recursive: true })
  writeFileSync(resolve(rootDir, 'public/version.json'), `${JSON.stringify({ version })}\n`)
  return version
}
