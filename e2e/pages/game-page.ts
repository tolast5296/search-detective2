import type { Page, Locator } from '@playwright/test'

/** ゲーム画面のページオブジェクト */
export class GamePage {
  readonly root: Locator
  readonly header: Locator

  // 検索
  readonly keywordInput: Locator
  readonly searchButton: Locator
  readonly hitCount: Locator
  readonly resultRows: Locator
  readonly recordDetail: Locator

  // 調査ボード
  readonly board: Locator
  readonly factCards: Locator

  // ノベル
  readonly novelOverlay: Locator
  readonly dialogueBox: Locator

  // ヘッダーボタン
  readonly saveButton: Locator

  constructor(private page: Page) {
    this.root = page.locator('.game-screen')
    this.header = page.locator('.game-screen__header')

    // 検索
    this.keywordInput = page.locator('#sf-keyword')
    this.searchButton = page.locator('.search-form button[type="submit"]')
    this.hitCount = page.locator('.result-list__hit-count')
    this.resultRows = page.locator('.result-row[role="button"]')
    this.recordDetail = page.locator('.record-detail')

    // 調査ボード
    this.board = page.locator('.investigation-board')
    this.factCards = page.locator('.fact-card')

    // ノベル
    this.novelOverlay = page.locator('.novel-overlay')
    this.dialogueBox = page.locator('.dialogue-box')

    // ヘッダーボタン: ゲーム画面ヘッダー内の最初のボタン（セーブ）
    this.saveButton = page.locator('.game-screen__header button').first()
  }

  async waitForVisible(): Promise<void> {
    await this.root.waitFor({ state: 'visible', timeout: 15_000 })
  }

  /** ノベルの台詞を1行送る */
  async advanceNovelLine(): Promise<void> {
    await this.dialogueBox.click()
  }

  /** ノベルが表示されていれば指定行数分送る */
  async skipNovelUntilHidden(maxClicks = 50): Promise<void> {
    for (let i = 0; i < maxClicks; i++) {
      const visible = await this.dialogueBox.isVisible().catch(() => false)
      if (!visible) break
      await this.dialogueBox.click()
      await this.page.waitForTimeout(100)
    }
  }

  /** キーワード検索を実行する */
  async searchByKeyword(keyword: string): Promise<void> {
    await this.keywordInput.fill(keyword)
    await this.searchButton.click()
  }

  /** 検索結果の N 番目の行を選択する（0-indexed） */
  async selectResultRow(index: number): Promise<void> {
    await this.resultRows.nth(index).click()
  }

  /** レコード詳細のピンボタンをクリックする（最初のフィールド） */
  async pinFirstField(): Promise<void> {
    const pinButton = this.recordDetail.locator('.record-detail__field button').first()
    await pinButton.click()
  }

  /** セーブ/ロード画面を開く */
  async openSaveLoad(): Promise<void> {
    await this.saveButton.click()
  }
}
