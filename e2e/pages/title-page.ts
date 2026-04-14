import type { Page, Locator } from '@playwright/test'

/** タイトル画面のページオブジェクト */
export class TitlePage {
  readonly root: Locator
  readonly gameTitle: Locator
  readonly menuNewGame: Locator
  readonly menuContinue: Locator
  readonly menuSettings: Locator

  constructor(private page: Page) {
    this.root = page.locator('.title-screen')
    this.gameTitle = page.locator('.title-screen__game-title')
    this.menuNewGame = page.locator('[data-menu-item]').first()
    this.menuContinue = page.locator('[data-menu-item]').nth(1)
    this.menuSettings = page.locator('[data-menu-item]').nth(2)
  }

  async waitForVisible(): Promise<void> {
    await this.root.waitFor({ state: 'visible', timeout: 15_000 })
  }

  async clickNewGame(): Promise<void> {
    await this.menuNewGame.click()
  }

  async clickContinue(): Promise<void> {
    await this.menuContinue.click()
  }
}
