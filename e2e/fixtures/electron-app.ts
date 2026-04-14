import { test as base, type ElectronApplication, type Page } from '@playwright/test'
import { _electron } from '@playwright/test'
import { mkdtemp, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'

interface ElectronFixtures {
  electronApp: ElectronApplication
  page: Page
}

const PROJECT_ROOT = join(import.meta.dirname, '..', '..')

export const test = base.extend<ElectronFixtures>({
  // eslint-disable-next-line no-empty-pattern
  electronApp: async ({}, use) => {
    const userDataDir = await mkdtemp(join(tmpdir(), 'search-detective-e2e-'))

    const app = await _electron.launch({
      args: ['.'],
      cwd: PROJECT_ROOT,
      env: {
        ...process.env,
        NODE_ENV: 'test',
        ELECTRON_E2E_USER_DATA: userDataDir,
      },
    })

    await use(app)

    await app.close()
    await rm(userDataDir, { recursive: true, force: true })
  },

  page: async ({ electronApp }, use) => {
    const window = await electronApp.firstWindow()
    await window.waitForLoadState('domcontentloaded')
    await use(window)
  },
})

export { expect } from '@playwright/test'
