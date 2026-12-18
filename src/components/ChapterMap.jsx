export default function ChapterMap({ chapters, activeId, completed, onSelect }) {
  return (
    <aside className="chapter-sidebar" aria-label="Adventure chapters">
      <div className="sidebar-heading">
        <span className="eyebrow">YOUR STORY MAP</span>
        <span className="map-count">{String(chapters.length).padStart(2, '0')} CHAPTERS</span>
      </div>
      <div className="chapter-list">
        <div className="story-route" aria-hidden="true" />
        {chapters.map((chapter, index) => {
          const isActive = chapter.id === activeId;
          const isDone = completed.includes(chapter.id);
          return (
            <button
              className={`chapter-link ${isActive ? 'is-active' : ''} ${isDone ? 'is-complete' : ''}`}
              key={chapter.id}
              onClick={() => onSelect(chapter.id)}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="chapter-node">
                {isDone ? <span className="check-mark">✓</span> : <span>{chapter.number}</span>}
              </span>
              <span className="chapter-link-copy">
                <span className="chapter-link-title">{chapter.shortTitle}</span>
                <span className="chapter-link-sub">{index === 0 ? 'Start here' : `Chapter ${chapter.number}`}</span>
              </span>
              {isActive && <span className="active-caret">↗</span>}
            </button>
          );
        })}
      </div>
      <div className="map-note">
        <span className="map-note-icon">✦</span>
        <p>Every command is a small step toward a story only you can tell.</p>
        <span className="note-signature">— your guide</span>
      </div>
    </aside>
  );
}