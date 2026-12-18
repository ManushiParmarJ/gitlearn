import { useMemo, useState } from 'react';
import ChapterBriefing from './components/ChapterBriefing.jsx';
import ChapterMap from './components/ChapterMap.jsx';
import CommandReference from './components/CommandReference.jsx';
import GitPlayground from './components/GitPlayground.jsx';
import { chapters } from './data/chapters.js';
import { createInitialGitState, simulateGitCommand } from './lib/gitSimulator.js';
import { completeChapter, createQuestState, getQuestProgress } from './lib/questState.js';

function LogoMark() {
  return <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>;
}

export default function App() {
  const [activeId, setActiveId] = useState(chapters[0].id);
  const [gitState, setGitState] = useState(createInitialGitState);
  const [quest, setQuest] = useState(() => createQuestState());
  const [terminalInput, setTerminalInput] = useState('');
  const [referenceOpen, setReferenceOpen] = useState(false);
  const [toast, setToast] = useState('');
  const chapter = chapters.find(item => item.id === activeId) ?? chapters[0];
  const currentIndex = chapters.findIndex(item => item.id === chapter.id);
  const progress = useMemo(() => getQuestProgress(quest, chapters.length), [quest]);
  const isComplete = quest.completed.includes(chapter.id);

  function chooseChapter(id) {
    setActiveId(id);
    setToast('');
  }

  function runCommand(command) {
    setTerminalInput(command);
    setGitState(current => simulateGitCommand(current, command));
  }

  function goToChapter(index) {
    const next = chapters[Math.max(0, Math.min(chapters.length - 1, index))];
    chooseChapter(next.id);
  }

  function exploreChapter() {
    document.getElementById('playground')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function markComplete() {
    if (isComplete) return;
    setQuest(current => completeChapter(current, chapter.id));
    setToast(`Chapter ${chapter.number} added to your story ✦`);
    window.setTimeout(() => setToast(''), 2800);
  }

  function pickCommand(command, chapterId) {
    if (chapterId) setActiveId(chapterId);
    runCommand(command);
    window.setTimeout(() => document.getElementById('playground')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 40);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={event => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} aria-label="Git Fable home">
          <LogoMark />
          <span className="brand-name">git<span>fable</span></span>
          <span className="brand-edition">A LITTLE ADVENTURE IN GIT</span>
        </a>
        <div className="topbar-center"><span className="tiny-sun">✦</span> YOUR FIELD GUIDE TO VERSION CONTROL</div>
        <div className="topbar-actions">
          <button className="atlas-button" onClick={() => setReferenceOpen(true)}><span>⌘</span> Command atlas</button>
          <div className="top-progress" aria-label={`${progress.percent}% of chapters completed`}>
            <div className="top-progress-label"><span>YOUR JOURNEY</span><strong>{String(progress.completed).padStart(2, '0')}<i>/{String(progress.total).padStart(2, '0')}</i></strong></div>
            <div className="top-progress-track"><i style={{ width: `${progress.percent}%` }} /></div>
          </div>
          <div className="avatar-seal">J<span>✦</span></div>
        </div>
      </header>

      <main className="page-layout">
        <ChapterMap chapters={chapters} activeId={activeId} completed={quest.completed} onSelect={chooseChapter} />
        <div className="story-content">
          <div className="breadcrumb"><span>FIELD NOTES</span><i>/</i><span>THE GIT ADVENTURE</span><i>/</i><strong>CH. {chapter.number}</strong></div>
          <ChapterBriefing
            chapter={chapter}
            currentIndex={currentIndex}
            total={chapters.length}
            completed={isComplete}
            onContinue={exploreChapter}
            onPrevious={() => goToChapter(currentIndex - 1)}
            onNext={() => goToChapter(currentIndex + 1)}
          />

          <div className="chapter-divider"><span>✦</span><i /><span>THE ADVENTURE CONTINUES</span><i /><span>✦</span></div>

          <GitPlayground
            chapter={chapter}
            gitState={gitState}
            input={terminalInput}
            onInputChange={setTerminalInput}
            onRun={runCommand}
            onComplete={markComplete}
            completed={isComplete}
          />
          {chapter.warning && (
            <aside className="safety-note">
              <span className="safety-icon">!</span>
              <div><strong>A note on the hard way back</strong><p>{chapter.warning}</p></div>
              <span className="safety-stamp">HANDLE<br />WITH CARE</span>
            </aside>
          )}

          <footer className="page-footer">
            <div><LogoMark /><span>That’s one more thing Git can do.</span></div>
            <span>MADE FOR THE CURIOUS <i>✦</i> KEEP ON CREATING</span>
          </footer>
        </div>
      </main>
      {toast && <div className="toast-message" role="status"><span>✦</span>{toast}</div>}
      {referenceOpen && <CommandReference onClose={() => setReferenceOpen(false)} onPickCommand={pickCommand} />}
    </div>
  );
}