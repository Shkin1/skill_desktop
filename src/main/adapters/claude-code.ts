import { readdirSync, readFileSync, existsSync, statSync, renameSync, writeFileSync, mkdirSync } from 'fs'
import { join, basename } from 'path'
import { homedir } from 'os'
import { Skill } from '../../renderer/src/types/skill'

const CLAUDE_SKILLS_PATH = join(homedir(), '.claude', 'skills')
const CLAUDE_COMMANDS_PATH = join(homedir(), '.claude', 'commands')

export const name = 'claude-code'
export const version = '1.0.0'

function parseSkillMetadata(skillPath: string): { name: string; description: string; version: string } {
  const skillMdPath = join(skillPath, 'skill.md')
  const skillJsonPath = join(skillPath, 'skill.json')

  if (existsSync(skillMdPath)) {
    const content = readFileSync(skillMdPath, 'utf-8')
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---/)
    if (frontmatterMatch) {
      const frontmatter = frontmatterMatch[1]
      const nameMatch = frontmatter.match(/name:\s*(.+)/)
      const descMatch = frontmatter.match(/description:\s*(.+)/)
      const versionMatch = frontmatter.match(/version:\s*(.+)/)

      return {
        name: nameMatch?.[1]?.trim() || basename(skillPath),
        description: descMatch?.[1]?.trim() || '',
        version: versionMatch?.[1]?.trim() || '1.0.0'
      }
    }
  }

  if (existsSync(skillJsonPath)) {
    try {
      const content = readFileSync(skillJsonPath, 'utf-8')
      const json = JSON.parse(content)
      return {
        name: json.name || basename(skillPath),
        description: json.description || '',
        version: json.version || '1.0.0'
      }
    } catch {
      // Fall through to default
    }
  }

  return {
    name: basename(skillPath),
    description: '',
    version: '1.0.0'
  }
}

function isDisabled(skillPath: string): boolean {
  const disabledMarkerPath = join(skillPath, '.disabled')
  return existsSync(disabledMarkerPath) || basename(skillPath).startsWith('.')
}

export async function scanSkills(): Promise<Skill[]> {
  const skills: Skill[] = []
  const errors: string[] = []

  if (existsSync(CLAUDE_SKILLS_PATH)) {
    const entries = readdirSync(CLAUDE_SKILLS_PATH, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.isDirectory() && !entry.name.startsWith('.')) {
        const skillPath = join(CLAUDE_SKILLS_PATH, entry.name)
        const metadata = parseSkillMetadata(skillPath)
        const stats = statSync(skillPath)

        skills.push({
          id: `claude-${entry.name}`,
          name: metadata.name,
          description: metadata.description,
          tool: 'claude',
          enabled: !isDisabled(skillPath),
          version: metadata.version,
          path: skillPath,
          config: {},
          lastModified: stats.mtime.toISOString(),
          createdAt: stats.birthtime.toISOString()
        })
      }
    }
  }

  if (existsSync(CLAUDE_COMMANDS_PATH)) {
    const entries = readdirSync(CLAUDE_COMMANDS_PATH, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.isDirectory() && !entry.name.startsWith('.')) {
        const skillPath = join(CLAUDE_COMMANDS_PATH, entry.name)
        const metadata = parseSkillMetadata(skillPath)
        const stats = statSync(skillPath)

        skills.push({
          id: `claude-cmd-${entry.name}`,
          name: metadata.name,
          description: metadata.description,
          tool: 'claude',
          enabled: !isDisabled(skillPath),
          version: metadata.version,
          path: skillPath,
          config: {},
          lastModified: stats.mtime.toISOString(),
          createdAt: stats.birthtime.toISOString()
        })
      }
    }
  }

  return skills
}

export async function enableSkill(skill: Skill): Promise<void> {
  const disabledMarkerPath = join(skill.path, '.disabled')
  if (existsSync(disabledMarkerPath)) {
    writeFileSync(disabledMarkerPath, '')
  }

  if (basename(skill.path).startsWith('.')) {
    const newPath = join(skill.path, '..', basename(skill.path).slice(1))
    renameSync(skill.path, newPath)
  }
}

export async function disableSkill(skill: Skill): Promise<void> {
  const disabledMarkerPath = join(skill.path, '.disabled')
  writeFileSync(disabledMarkerPath, 'disabled')
}

export async function getSkillConfig(skill: Skill): Promise<unknown> {
  const configPath = join(skill.path, 'config.json')
  if (existsSync(configPath)) {
    const content = readFileSync(configPath, 'utf-8')
    return JSON.parse(content)
  }
  return null
}

export async function updateSkillConfig(skill: Skill, config: unknown): Promise<void> {
  const configPath = join(skill.path, 'config.json')
  writeFileSync(configPath, JSON.stringify(config, null, 2))
}