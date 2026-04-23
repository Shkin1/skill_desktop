import { useEffect } from 'react'
import { useSkillStore } from './stores/skillStore'
import Sidebar from './components/Sidebar'
import Toolbar from './components/Toolbar'
import SkillList from './components/SkillList'

function App() {
  const { loadSkills, loading, error } = useSkillStore()

  useEffect(() => {
    loadSkills()
  }, [loadSkills])

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <Toolbar />
        <div className="flex-1 overflow-auto p-4">
          {loading && (
            <div className="flex items-center justify-center h-full">
              <div className="text-gray-500">Loading skills...</div>
            </div>
          )}
          {error && (
            <div className="flex items-center justify-center h-full">
              <div className="text-red-500">{error}</div>
            </div>
          )}
          {!loading && !error && <SkillList />}
        </div>
      </main>
    </div>
  )
}

export default App