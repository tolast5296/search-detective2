import { app } from 'electron'
import { join } from 'node:path'
import * as fs from 'node:fs/promises'
import type {
  SaveWriteRequest,
  SaveReadRequest,
  SaveDeleteRequest,
  SaveData,
  SaveSlotMeta,
  IPCErrorCode,
} from '@common/ipc-types'

const SLOT_FILES: Record<number, string> = {
  0: 'auto.json',
  1: 'slot1.json',
  2: 'slot2.json',
  3: 'slot3.json',
}

function getSavesDir(): string {
  return join(app.getPath('userData'), 'saves')
}

function getSlotPath(slotId: number): string {
  const fileName = SLOT_FILES[slotId]
  if (!fileName) {
    const err = new Error(`Invalid slot ID: ${slotId}`)
    ;(err as Error & { code: IPCErrorCode }).code = 'INVALID_REQUEST'
    throw err
  }
  return join(getSavesDir(), fileName)
}

async function ensureSavesDir(): Promise<void> {
  await fs.mkdir(getSavesDir(), { recursive: true })
}

export async function handleSaveWrite(req: SaveWriteRequest): Promise<void> {
  await ensureSavesDir()
  const filePath = getSlotPath(req.slotId)
  try {
    await fs.writeFile(filePath, JSON.stringify(req.data, null, 2), 'utf-8')
  } catch (err) {
    const wrapped = new Error(`Failed to write save file: ${(err as Error).message}`)
    ;(wrapped as Error & { code: IPCErrorCode }).code = 'SAVE_WRITE_FAILED'
    throw wrapped
  }
}

export async function handleSaveRead(req: SaveReadRequest): Promise<SaveData> {
  const filePath = getSlotPath(req.slotId)
  let raw: string
  try {
    raw = await fs.readFile(filePath, 'utf-8')
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      const wrapped = new Error(`Save slot ${req.slotId} not found`)
      ;(wrapped as Error & { code: IPCErrorCode }).code = 'SAVE_NOT_FOUND'
      throw wrapped
    }
    throw err
  }
  try {
    return JSON.parse(raw) as SaveData
  } catch {
    const wrapped = new Error(`Save slot ${req.slotId} is corrupted`)
    ;(wrapped as Error & { code: IPCErrorCode }).code = 'SAVE_CORRUPTED'
    throw wrapped
  }
}

export async function handleSaveList(): Promise<SaveSlotMeta[]> {
  const savesDir = getSavesDir()
  const slots: SaveSlotMeta[] = []

  for (const [idStr, fileName] of Object.entries(SLOT_FILES)) {
    const slotId = Number(idStr)
    const filePath = join(savesDir, fileName)
    try {
      const raw = await fs.readFile(filePath, 'utf-8')
      const data = JSON.parse(raw) as SaveData
      const fileStat = await fs.stat(filePath)
      slots.push({
        slotId,
        isEmpty: false,
        savedAt: data.meta.savedAt ?? fileStat.mtime.toISOString(),
        episode: data.meta.episodeNumber,
        phase: extractPhaseNumber(data.game?.phase),
        subPhase: extractSubPhase(data.game?.phase),
        playTimeSeconds: data.meta.playTime,
      })
    } catch {
      slots.push({ slotId, isEmpty: true })
    }
  }

  return slots
}

function extractPhaseNumber(phase: unknown): number | undefined {
  if (typeof phase === 'number') return phase
  if (phase && typeof phase === 'object' && 'phase' in phase) {
    return (phase as { phase: number }).phase
  }
  return undefined
}

function extractSubPhase(phase: unknown): string | null | undefined {
  if (phase && typeof phase === 'object' && 'subPhase' in phase) {
    return (phase as { subPhase: string | null }).subPhase
  }
  return undefined
}

export async function handleSaveDelete(req: SaveDeleteRequest): Promise<void> {
  const filePath = getSlotPath(req.slotId)
  try {
    await fs.unlink(filePath)
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      const wrapped = new Error(`Save slot ${req.slotId} not found`)
      ;(wrapped as Error & { code: IPCErrorCode }).code = 'SAVE_NOT_FOUND'
      throw wrapped
    }
    throw err
  }
}
