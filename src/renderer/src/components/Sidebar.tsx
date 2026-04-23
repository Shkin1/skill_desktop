import { useSkillStore } from '@/stores/skillStore'
import { LayoutGrid, Settings, Search } from 'lucide-react'

const tools = [
  { id: 'claude', name: 'Claude Code', color: 'bg-orange-500' },
  { id: 'cursor', name: 'Cursor', color: 'bg-purple-500' }
]

function Sidebar() {
  const { setSelectedTool, selectedTool, getStats } = useSkillStore()
  const stats = getStats()

  return (
    <aside className="w-64 bg-gray-100 border-r border-gray-200 flex flex-col">
      <header className="p-4 border-b border-gray-200">
        <h1 className="text-xl font-semibold text-gray-800">Skill Desktop</h1>
      </header>

      <nav className="flex-1 p-4">
        <section className="mb-6">
          <h2 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
            Dashboard
          </h2>
          <button
            onClick={() => setSelectedTool(null)}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors ${
              selectedTool === null
                ? 'bg-gray-200 text-gray-900'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>All Skills</span>
            <span className="ml-auto text-sm text-gray-400">{stats.total}</span>
          </button>
        </section>

        <section className="mb-6">
          <h2 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
            By Tool
          </h2>
          <ul className="space-y-1">
            {tools.map(tool => (
              <li key={tool.id}>
                <button
                  onClick={() => setSelectedTool(tool.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-left transition-colors ${
                    selectedTool === tool.id
                      ? 'bg-gray-200 text-gray-900'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <div className={`w-2 h-2 rounded-full ${tool.color}`} />
                  <span>{tool.name}</span>
                  <span className="ml-auto text-sm text-gray-400">
                    {stats.byTool[tool.id] || 0}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
            Status
          </h2>
          <ul className="space-y-1">
            <li>
              <div className="flex items-center gap-2 px-3 py-2 text-gray-600">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span>Enabled</span>
                <span className="ml-auto text-sm text-gray-400">{stats.enabled}</span>
              </div>
            </li>
            <li>
              <div className="flex items-center gap-2 px-3 py-2 text-gray-600">
                <div className="w-2 h-2 rounded-full bg-gray-400" />
                <span>Disabled</span>
                <span className="ml-auto text-sm text-gray-400">{stats.disabled}</span>
              </div>
            </li>
          </ul>
        </section>
      </nav>

      <footer className="p-4 border-t border-gray-200">
        <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors">
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </button>
      </footer>
    </aside>
  )
}

export default Sidebar