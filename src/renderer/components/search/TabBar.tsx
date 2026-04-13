interface Tab {
  id: string
  label: string
}

interface TabBarProps {
  tabs: Tab[]
  activeTab: string
  onTabChange: (tabId: string) => void
}

export function TabBar({ tabs, activeTab, onTabChange }: TabBarProps): JSX.Element {
  const handleKeyDown = (e: React.KeyboardEvent, currentIndex: number): void => {
    let nextIndex: number | null = null

    if (e.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % tabs.length
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
    }

    if (nextIndex !== null) {
      e.preventDefault()
      onTabChange(tabs[nextIndex].id)
    }
  }

  return (
    <div className="tab-bar" role="tablist">
      {tabs.map((tab, index) => (
        <button
          key={tab.id}
          className={`tab-bar__tab${activeTab === tab.id ? ' tab-bar__tab--active' : ''}`}
          role="tab"
          aria-selected={activeTab === tab.id}
          tabIndex={activeTab === tab.id ? 0 : -1}
          onClick={() => onTabChange(tab.id)}
          onKeyDown={(e) => handleKeyDown(e, index)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
