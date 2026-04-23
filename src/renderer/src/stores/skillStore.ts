import { create } from 'zustand'
import { Skill, SkillStats } from '@/types/skill'

interface SkillStore {
  skills: Skill[]
  loading: boolean
  error: string | null
  searchQuery: string
  selectedTool: string | null
  loadSkills: () => Promise<void>
  toggleSkill: (id: string) => Promise<void>
  setSearchQuery: (query: string) => void
  setSelectedTool: (tool: string | null) => void
  getStats: () => SkillStats
  getFilteredSkills: () => Skill[]
}

export const useSkillStore = create<SkillStore>((set, get) => ({
  skills: [],
  loading: false,
  error: null,
  searchQuery: '',
  selectedTool: null,

  loadSkills: async () => {
    set({ loading: true, error: null })
    try {
      const skills = await window.electron.invoke('skill:list') as Skill[]
      set({ skills, loading: false })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load skills'
      set({ error: message, loading: false })
    }
  },

  toggleSkill: async (id: string) => {
    try {
      await window.electron.invoke('skill:toggle', id)
      const skills = get().skills.map(s =>
        s.id === id ? { ...s, enabled: !s.enabled } : s
      )
      set({ skills })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to toggle skill'
      set({ error: message })
    }
  },

  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setSelectedTool: (tool: string | null) => set({ selectedTool: tool }),

  getStats: () => {
    const skills = get().skills
    const stats: SkillStats = {
      total: skills.length,
      enabled: skills.filter(s => s.enabled).length,
      disabled: skills.filter(s => !s.enabled).length,
      byTool: {}
    }
    skills.forEach(s => {
      stats.byTool[s.tool] = (stats.byTool[s.tool] || 0) + 1
    })
    return stats
  },

  getFilteredSkills: () => {
    const { skills, searchQuery, selectedTool } = get()
    return skills.filter(skill => {
      const matchesSearch = searchQuery === '' ||
        skill.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        skill.description.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesTool = selectedTool === null || skill.tool === selectedTool
      return matchesSearch && matchesTool
    })
  }
}))