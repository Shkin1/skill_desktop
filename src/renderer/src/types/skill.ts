export interface Skill {
  id: string
  name: string
  description: string
  tool: 'claude' | 'cursor' | string
  enabled: boolean
  version: string
  path: string
  config: Record<string, unknown>
  lastModified: string
  createdAt: string
}

export interface IToolAdapter {
  name: string
  version: string
  scanSkills(): Promise<Skill[]>
  enableSkill(skill: Skill): Promise<void>
  disableSkill(skill: Skill): Promise<void>
  getSkillConfig(skill: Skill): Promise<unknown>
  updateSkillConfig(skill: Skill, config: unknown): Promise<void>
}

export interface ScanResult {
  skills: Skill[]
  errors: string[]
  duration: number
}

export interface SkillStats {
  total: number
  enabled: number
  disabled: number
  byTool: Record<string, number>
}