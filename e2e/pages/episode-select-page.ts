import type { Page, Locator } from '@playwright/test'

/** エピソード選択画面のページオブジェクト */
export class EpisodeSelectPage {
  readonly root: Locator
  readonly heading: Locator
  readonly cards: Locator
  readonly unlockedCards: Locator

  constructor(private page: Page) {
    this.root = page.locator('.episode-select')
    this.heading = page.locator('.episode-select__heading')
    this.cards = page.locator('[data-episode-card]')
    this.unlockedCards = page.locator('[data-episode-card][data-locked="false"]')
  }

  async waitForVisible(): Promise<void> {
    await this.root.waitFor({ state: 'visible' })
  }

  async selectEpisode(episodeNumber: number): Promise<void> {
    const card = this.cards.nth(episodeNumber - 1)
    await card.click()
  }
}
