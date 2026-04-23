import { useSkillStore } from '@/stores/skillStore'
import SkillCard from './SkillCard'

function SkillList() {
  const { getFilteredSkills, loading } = useSkillStore()
  const skills = getFilteredSkills()

  if (loading) {
    return null
  }

  if (skills.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-gray-500">
          <p className="text-lg">No skills found</p>
          <p className="text-sm mt-1">Try adjusting your search or filter</p>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {skills.map(skill => (
        <SkillCard key={skill.id} skill={skill} />
      ))}
    </div>
  )
}

export default SkillList