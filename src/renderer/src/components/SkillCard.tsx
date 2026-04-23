import { Skill } from '@/types/skill'
import { useSkillStore } from '@/stores/skillStore'
import { ToggleLeft, ToggleRight, ExternalLink } from 'lucide-react'

interface SkillCardProps {
  skill: Skill
}

function SkillCard({ skill }: SkillCardProps) {
  const { toggleSkill } = useSkillStore()

  const handleOpenFolder = async () => {
    await window.electron.invoke('skill:open-folder', skill.id)
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 hover:border-gray-300 transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 truncate">{skill.name}</h3>
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{skill.description}</p>
        </div>

        <button
          onClick={() => toggleSkill(skill.id)}
          className={`p-2 rounded-lg transition-colors ${
            skill.enabled
              ? 'text-green-600 hover:bg-green-50'
              : 'text-gray-400 hover:bg-gray-50'
          }`}
          title={skill.enabled ? 'Disable skill' : 'Enable skill'}
        >
          {skill.enabled ? (
            <ToggleRight className="w-5 h-5" />
          ) : (
            <ToggleLeft className="w-5 h-5" />
          )}
        </button>
      </div>

      <div className="flex items-center gap-2 mt-3">
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-orange-100 text-orange-700">
          {skill.tool}
        </span>
        {skill.version && (
          <span className="text-xs text-gray-400">v{skill.version}</span>
        )}
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
        <span className="text-xs text-gray-400">
          Updated {new Date(skill.lastModified).toLocaleDateString()}
        </span>
        <button
          onClick={handleOpenFolder}
          className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ExternalLink className="w-3 h-3" />
          <span>Open folder</span>
        </button>
      </div>
    </div>
  )
}

export default SkillCard