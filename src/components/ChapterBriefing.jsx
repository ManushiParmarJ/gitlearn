function SceneIllustration({ scene }) {
  const isBranch = scene === 'branches';
  const isJourney = scene === 'journey' || scene === 'connection';
  return (
    <div className={`scene-art scene-${scene}`} aria-hidden="true">
      <div className="scene-sun" />
      <div className="scene-orbit orbit-one" />
      <div className="scene-orbit orbit-two" />
      <div className="scene-mountain mountain-back" />
      <div className="scene-mountain mountain-front" />
      <div className="scene-path" />
      <div className="scene-spark spark-one">✦</div>
      <div className="scene-spark spark-two">✳</div>
      <div className="scene-spark spark-three">·</div>
      <div className="scene-commit commit-a" />
      <div className="scene-commit commit-b" />
      <div className="scene-commit commit-c" />
      {isBranch && <div className="scene-branch-path" />}
      {isJourney && <div className="scene-postcard"><span>LOCAL</span><i>↗</i><span>WORLD</span></div>}
      {!isJourney && <div className="scene-book"><span className="book-mark">⌘</span><span className="book-line" /><span className="book-line short" /></div>}
      <span className="art-caption">{isBranch ? 'choose your own path' : isJourney ? 'the story travels' : 'a new chapter begins'}</span>
    </div>
  );
}

export default function ChapterBriefing({ chapter, currentIndex, total, onContinue, onPrevious, onNext, completed }) {
  return (
    <section className="briefing">
      <div className="briefing-copy">
        <div className="chapter-kicker">
          <span className="kicker-icon">✳</span>
          <span>CHAPTER {chapter.number}</span>
          <span className="kicker-divider">/</span>
          <span>{chapter.label.toUpperCase()}</span>
        </div>
        <h1 key={chapter.id} className="chapter-title">{chapter.title}</h1>
        <p className="chapter-description">{chapter.description}</p>
        <div className="story-quote">
          <span className="quote-rule" />
          <span>{chapter.mood}</span>
        </div>
        <div className="chapter-actions">
          <button className="primary-button" onClick={onContinue}>
            {completed ? 'Chapter complete' : 'Begin this chapter'}
            <span className="button-arrow">↗</span>
          </button>
          <span className="time-note"><span className="tiny-sun">✦</span> 3 min adventure</span>
        </div>
        <div className="chapter-pager">
          <button onClick={onPrevious} disabled={currentIndex === 0} aria-label="Previous chapter">←</button>
          <span>{String(currentIndex + 1).padStart(2, '0')} <i>/</i> {String(total).padStart(2, '0')}</span>
          <button onClick={onNext} disabled={currentIndex === total - 1} aria-label="Next chapter">→</button>
          <span className="pager-hint">CHOOSE YOUR NEXT PAGE</span>
        </div>
      </div>
      <SceneIllustration scene={chapter.scene} />
    </section>
  );
}