import { commandReference } from '../data/commandReference.js';
import Terminal from './Terminal.jsx';

const allCommands = commandReference.flatMap(group => group.commands);

function FileIcon({ kind }) {
  const labels = { python: 'py', markdown: 'md', css: 'css' };
  return <span className={`file-icon file-${kind}`}>{labels[kind] ?? 'txt'}</span>;
}

function CommitGraph({ commits, branch }) {
  const visible = commits.slice(-4);
  return (
    <div className="graph-panel">
      <div className="graph-heading"><span>THE COMMIT TRAIL</span><span className="graph-branch">⑂ {branch}</span></div>
      <div className="graph-canvas">
        <div className="graph-track" />
        {visible.length ? visible.map((commit, index) => (
          <div className="graph-commit" key={commit.hash} style={{ left: `${18 + index * 19}%`, animationDelay: `${index * 80}ms` }}>
            <span className="graph-dot" />
            <span className="graph-label">{commit.hash}</span>
          </div>
        )) : (
          <div className="graph-empty">
            <span className="graph-hollow-dot" />
            <span>Your first commit will<br />leave a mark here.</span>
          </div>
        )}
        <div className="graph-branch-line" />
        <span className="graph-origin-label">YOU ARE HERE</span>
      </div>
      <div className="graph-legend"><span><i className="legend-main" /> main story</span><span>{commits.length} {commits.length === 1 ? 'snapshot' : 'snapshots'}</span></div>
    </div>
  );
}

export default function GitPlayground({ chapter, gitState, input, onInputChange, onRun, onComplete, completed }) {
  const modified = gitState.files.filter(file => file.status !== 'clean' || file.staged);
  return (
    <section className="playground" id="playground">
      <div className="section-heading">
        <div>
          <div className="section-eyebrow"><span className="section-star">✳</span> YOUR TURN, STORYTELLER</div>
          <h2>Make the next move.</h2>
        </div>
        <span className="hands-on-tag">HANDS-ON <i>✦</i></span>
      </div>
      <p className="playground-intro">Try a command, watch your little project change, and see what Git remembers.</p>

      <div className="playground-terminal">
        <Terminal value={input} onChange={onInputChange} onRun={onRun} output={gitState.lastOutput} />
      </div>

      <div className="quest-strip">
        <div className="quest-icon">✦</div>
        <div className="quest-copy"><span>CHAPTER QUEST</span><strong>{chapter.objective}</strong></div>
        <div className="quest-progress-dots" aria-label={`${modified.length} changed files`}>
          {[0, 1, 2].map(dot => <i key={dot} className={dot < Math.min(modified.length, 3) ? 'filled' : ''} />)}
        </div>
        <button className={`quest-status ${completed ? 'quest-done' : ''}`} onClick={onComplete} disabled={completed}>
          {completed ? '✓ CHAPTER COMPLETE' : 'MARK CHAPTER COMPLETE ↗'}
        </button>
      </div>

      <div className="workbench">
        <div className="workbench-left">
          <div className="workbench-panel-head"><span>PROJECT FILES</span><span className="file-count">{gitState.files.length} files</span></div>
          <div className="file-tree">
            <div className="folder-row"><span className="folder-caret">⌄</span><span className="folder-icon">▰</span><span>my-little-project</span></div>
            {gitState.files.map(file => (
              <button
                className={`file-row ${file.status !== 'clean' ? 'file-changed' : ''} ${file.staged ? 'file-staged' : ''}`}
                key={file.name}
                onClick={() => onRun(`git add ${file.name}`)}
                title={`Stage ${file.name}`}
              >
                <FileIcon kind={file.kind} />
                <span>{file.name}</span>
                <span className="file-state">{file.staged ? 'staged' : file.status === 'clean' ? '' : file.status}</span>
                {file.status === 'modified' && !file.staged && <i className="file-marker modified-marker" />}
                {file.status === 'untracked' && !file.staged && <i className="file-marker untracked-marker" />}
                {file.staged && <i className="file-marker staged-marker">✓</i>}
              </button>
            ))}
          </div>
          <div className="file-tree-hint"><span>↳</span> Click a file to stage it</div>
          <CommitGraph commits={gitState.commits} branch={gitState.branch} />
        </div>

        <div className="workbench-right">
          <div className="command-guide">
            <div className="workbench-panel-head"><span>CHAPTER COMMANDS</span><span className="command-total">{String(chapter.commands.length).padStart(2, '0')}</span></div>
            <div className="command-list">
              {chapter.commands.map(command => {
                const match = allCommands.find(([example]) => example === command);
                return (
                  <button className="command-chip" key={command} onClick={() => onRun(command)}>
                    <span className="command-chip-code">{command}</span>
                    <span className="command-chip-purpose">{match?.[1] ?? 'Try this command'}</span>
                    <span className="command-chip-arrow">↗</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <div className="lesson-note">
        <span className="lesson-note-icon">✧</span>
        <p><strong>A note from your guide</strong><br />{chapter.lesson}</p>
        <span className="lesson-doodle">✳</span>
      </div>
    </section>
  );
}