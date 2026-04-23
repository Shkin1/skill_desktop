import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import { Skill } from '../../renderer/src/types/skill'

let db: Database.Database | null = null

function getDbPath(): string {
  const userDataPath = app.getPath('userData')
  return join(userDataPath, 'skill-desktop.db')
}

export function initDatabase(): void {
  const dbPath = getDbPath()
  db = new Database(dbPath)

  db.exec(`
    CREATE TABLE IF NOT EXISTS skills (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      tool TEXT NOT NULL,
      enabled INTEGER DEFAULT 1,
      version TEXT,
      path TEXT UNIQUE,
      config TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      skill_id TEXT,
      config TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (skill_id) REFERENCES skills(id)
    );

    CREATE TABLE IF NOT EXISTS usage_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      skill_id TEXT,
      action TEXT,
      timestamp TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (skill_id) REFERENCES skills(id)
    );
  `)
}

export function closeDatabase(): void {
  if (db) {
    db.close()
    db = null
  }
}

export function getAllSkills(): Skill[] {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare(`
    SELECT id, name, tool, enabled, version, path, config, created_at, updated_at
    FROM skills
    ORDER BY name ASC
  `)

  const rows = stmt.all() as Array<{
    id: string
    name: string
    tool: string
    enabled: number
    version: string | null
    path: string
    config: string | null
    created_at: string
    updated_at: string
  }>

  return rows.map(row => ({
    id: row.id,
    name: row.name,
    tool: row.tool,
    enabled: row.enabled === 1,
    version: row.version || '',
    path: row.path,
    config: row.config ? JSON.parse(row.config) : {},
    lastModified: row.updated_at,
    createdAt: row.created_at
  }))
}

export function getSkillById(id: string): Skill | null {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare(`
    SELECT id, name, tool, enabled, version, path, config, created_at, updated_at
    FROM skills WHERE id = ?
  `)

  const row = stmt.get(id) as {
    id: string
    name: string
    tool: string
    enabled: number
    version: string | null
    path: string
    config: string | null
    created_at: string
    updated_at: string
  } | undefined

  if (!row) return null

  return {
    id: row.id,
    name: row.name,
    tool: row.tool,
    enabled: row.enabled === 1,
    version: row.version || '',
    path: row.path,
    config: row.config ? JSON.parse(row.config) : {},
    lastModified: row.updated_at,
    createdAt: row.created_at
  }
}

export function upsertSkill(skill: Skill): void {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare(`
    INSERT INTO skills (id, name, tool, enabled, version, path, config, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))
    ON CONFLICT(path) DO UPDATE SET
      name = excluded.name,
      tool = excluded.tool,
      enabled = excluded.enabled,
      version = excluded.version,
      config = excluded.config,
      updated_at = datetime('now')
  `)

  stmt.run(
    skill.id,
    skill.name,
    skill.tool,
    skill.enabled ? 1 : 0,
    skill.version || null,
    skill.path,
    JSON.stringify(skill.config)
  )
}

export function updateSkillEnabled(id: string, enabled: boolean): void {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare(`
    UPDATE skills SET enabled = ?, updated_at = datetime('now') WHERE id = ?
  `)

  stmt.run(enabled ? 1 : 0, id)
}

export function deleteSkill(id: string): void {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare('DELETE FROM skills WHERE id = ?')
  stmt.run(id)
}

export function logUsage(skillId: string, action: string): void {
  if (!db) return

  const stmt = db.prepare(`
    INSERT INTO usage_logs (skill_id, action) VALUES (?, ?)
  `)

  stmt.run(skillId, action)
}