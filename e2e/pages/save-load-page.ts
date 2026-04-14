import type { Page, Locator } from '@playwright/test'

/** セーブ/ロード画面のページオブジェクト */
export class SaveLoadPage {
  readonly modal: Locator
  readonly saveTab: Locator
  readonly loadTab: Locator
  readonly closeButton: Locator
  readonly slots: Locator

  constructor(private page: Page) {
    this.modal = page.locator('.save-load-modal')
    this.saveTab = page.locator('.save-load-modal__tab').first()
    this.loadTab = page.locator('.save-load-modal__tab').nth(1)
    this.closeButton = page.locator('.save-load-modal__close')
    this.slots = page.locator('.save-slot-card')
  }

  async waitForVisible(): Promise<void> {
    await this.modal.waitFor({ state: 'visible' })
  }

  async switchToSave(): Promise<void> {
    await this.saveTab.click()
  }

  async switchToLoad(): Promise<void> {
    await this.loadTab.click()
  }

  /** 指定スロット（1-indexed: 1=手動スロット1, 2=手動スロット2, 3=手動スロット3）にセーブする */
  async saveToSlot(slotIndex: number): Promise<void> {
    const slot = this.slots.nth(slotIndex)
    const actionButton = slot.locator('.save-slot-card__action button')
    await actionButton.click()
  }

  /** 指定スロットからロードする */
  async loadFromSlot(slotIndex: number): Promise<void> {
    const slot = this.slots.nth(slotIndex)
    const actionButton = slot.locator('.save-slot-card__action button')
    await actionButton.click()
  }

  async close(): Promise<void> {
    await this.closeButton.click()
  }
}
