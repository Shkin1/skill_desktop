import { ipcMain, shell } from 'electron'
import { CHANNELS } from './channels'
import * as db from '../services/Database'
import * as claudeAdapter from '../adapters/claude-code'

export function registerIpcHandlers(): void {
  ipcMain.handle(CHANNELS.SKILL_LIST, async () => {
    const skills = db.getAllSkills()
    return skills
  })

  ipcMain.handle(CHANNELS.SKILL_GET, async (_event, id: string) => {
    const skill = db.getSkillById(id)
    return skill
  })

  ipcMain.handle(CHANNELS.SKILL_TOGGLE, async (_event, id: string) => {
    const skill = db.getSkillById(id)
    if (!skill) {
      throw new Error(`Skill not found: ${id}`)
    }

    const newEnabled = !skill.enabled
    if (newEnabled) {
      await claudeAdapter.enableSkill(skill)
    } else {
      await claudeAdapter.disableSkill(skill)
    }

    db.updateSkillEnabled(id, newEnabled)
    db.logUsage(id, newEnabled ? 'enable' : 'disable')

    return db.getSkillById(id)
  })

  ipcMain.handle(CHANNELS.SKILL_SCAN, async () => {
    const scannedSkills = await claudeAdapter.scanSkills()

    for (const skill of scannedSkills) {
      db.upsertSkill(skill)
    }

    return db.getAllSkills()
  })

  ipcMain.handle(CHANNELS.SKILL_UPDATE, async (_event, id: string, config: unknown) => {
    const skill = db.getSkillById(id)
    if (!skill) {
      throw new Error(`Skill not found: ${id}`)
    }

    await claudeAdapter.updateSkillConfig(skill, config)

    const updatedSkill = {
      ...skill,
      config: config as Record<string, unknown>
    }
    db.upsertSkill(updatedSkill)

    return db.getSkillById(id)
  })

  ipcMain.handle(CHANNELS.SKILL_OPEN_FOLDER, async (_event, id: string) => {
    const skill = db.getSkillById(id)
    if (!skill) {
      throw new Error(`Skill not found: ${id}`)
    }

    await shell.openPath(skill.path)
  })

  ipcMain.handle(CHANNELS.SKILL_SYNC, async () => {
    const scannedSkills = await claudeAdapter.scanSkills()
    const existingSkills = db.getAllSkills()

    const existingPaths = new Set(existingSkills.map(s => s.path))

    for (const skill of scannedSkills) {
      db.upsertSkill(skill)
    }

    for (const existing of existingSkills) {
      if (!scannedSkills.find(s => s.path === existing.path)) {
        db.deleteSkill(existing.id)
      }
    }

    return db.getAllSkills()
  })
}