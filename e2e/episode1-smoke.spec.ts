import { test, expect } from './fixtures/electron-app'
import { TitlePage } from './pages/title-page'
import { EpisodeSelectPage } from './pages/episode-select-page'
import { GamePage } from './pages/game-page'
import { SaveLoadPage } from './pages/save-load-page'

test.describe('第1話スモークテスト', () => {
  test('タイトル → 第1話開始 → 検索 → ピン留め → セーブ/ロード', async ({ page }) => {
    const titlePage = new TitlePage(page)
    const episodeSelectPage = new EpisodeSelectPage(page)
    const gamePage = new GamePage(page)
    const saveLoadPage = new SaveLoadPage(page)

    // --- Step 1: タイトル画面が表示される ---
    await test.step('タイトル画面が表示される', async () => {
      // デバッグ: コンソールログを収集
      page.on('console', (msg) => console.log(`[renderer] ${msg.type()}: ${msg.text()}`))
      page.on('pageerror', (err) => console.error(`[renderer error] ${err.message}`))

      await titlePage.waitForVisible()
      await expect(titlePage.gameTitle).toBeVisible()
      await expect(titlePage.menuNewGame).toBeEnabled()
    })

    // --- Step 2: エピソード選択画面に遷移する ---
    await test.step('「はじめから」→ エピソード選択', async () => {
      await titlePage.clickNewGame()
      await episodeSelectPage.waitForVisible()
      // 第1話のみ解放済み
      const unlockedCount = await episodeSelectPage.unlockedCards.count()
      expect(unlockedCount).toBe(1)
    })

    // --- Step 3: 第1話を開始する ---
    await test.step('第1話を開始する', async () => {
      await episodeSelectPage.selectEpisode(1)
      // 画面遷移アニメーション（800ms）+ エピソード読み込みを待つ
      await gamePage.waitForVisible()
    })

    // --- Step 4: ノベルパートをスキップする ---
    await test.step('ノベルパートを進める', async () => {
      // ノベルが表示されていれば、対話ボックスを繰り返しクリックして進める
      // ep1-opening(19行) + ep1-setup(13行) = 32行 + 後続シーンも含めスキップ
      await gamePage.skipNovelUntilHidden(50)
    })

    // --- Step 5: 「つくも」で検索して4件ヒットする ---
    await test.step('「つくも」で検索して4件ヒットする', async () => {
      await gamePage.searchByKeyword('つくも')
      // 検索結果のヒット件数を確認
      await expect(gamePage.hitCount).toContainText('4')
    })

    // --- Step 6: レコード詳細を開きピン留めする ---
    await test.step('レコード詳細でピン留めする', async () => {
      // 1件目の検索結果をクリック
      await gamePage.selectResultRow(0)
      await expect(gamePage.recordDetail).toBeVisible()
      // 最初のフィールドのピンボタンをクリック
      await gamePage.pinFirstField()
      // 調査ボードにFactCardが追加されたことを確認
      await expect(gamePage.factCards.first()).toBeVisible({ timeout: 5_000 })
    })

    // --- Step 7: セーブする ---
    await test.step('セーブする', async () => {
      await gamePage.openSaveLoad()
      await saveLoadPage.waitForVisible()
      // スロット1（手動スロット1）にセーブ
      await saveLoadPage.saveToSlot(1)
      // セーブ完了を待つ
      await page.waitForTimeout(1_000)
      await saveLoadPage.close()
    })

    // --- Step 8: ロードして状態が復元される ---
    await test.step('ロードして状態が復元される', async () => {
      // セーブ/ロード画面を再度開く
      await gamePage.openSaveLoad()
      await saveLoadPage.waitForVisible()
      // ロードタブに切り替え
      await saveLoadPage.switchToLoad()
      // スロット1からロード
      await saveLoadPage.loadFromSlot(1)
      await page.waitForTimeout(1_000)
      // 検索結果が復元されていることを確認
      await expect(gamePage.hitCount).toContainText('4')
      // FactCardが復元されていることを確認
      await expect(gamePage.factCards.first()).toBeVisible()
    })
  })
})
