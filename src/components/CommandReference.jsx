import { useEffect, useMemo, useState } from 'react';
import { commandReference } from '../data/commandReference.js';
import { chapters } from '../data/chapters.js';

export default function CommandReference({ onClose, onPickCommand }) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => commandReference.map(group => ({
    ...group,
    commands: group.commands.filter(([command, purpose]) =>
      `${command} ${purpose}`.toLowerCase().includes(query.toLowerCase()))
  })).filter(group => group.commands.length), [query]);
  const total = commandReference.reduce((sum, group) => sum + group.commands.length, 0);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  function choose(command) {
    const chapter = chapters.find(item => item.commands.includes(command));
    onPickCommand(command, chapter?.id);
    onClose();
  }

  return (
    <div className="reference-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
      <section className="reference-drawer" role="dialog" aria-modal="true" aria-labelledby="reference-title">
        <div className="reference-topline"><span>FIELD GUIDE · {total} COMMANDS</span><button onClick={onClose} aria-label="Close command guide">×</button></div>
        <div className="reference-title-row">
          <div><span className="section-eyebrow">KEEP THIS CLOSE</span><h2 id="reference-title">The command atlas.</h2></div>
          <span className="atlas-stamp">GIT<br />101</span>
        </div>
        <label className="reference-search"><span aria-hidden="true">⌕</span><input aria-label="Search command atlas" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a command or idea…" autoFocus /></label>
        <div className="reference-groups">
          {filtered.map(group => (
            <section className="reference-group" key={group.group}>
              <h3><span>{group.icon}</span>{group.group}</h3>
              {group.commands.map(([command, purpose]) => (
                <button className="reference-row" key={command} onClick={() => choose(command)}>
                  <span><code>{command}</code><small>{purpose}</small></span><i>↗</i>
                </button>
              ))}
            </section>
          ))}
          {!filtered.length && <div className="no-results">No matches yet. Try another word.</div>}
        </div>
        <div className="reference-footer"><span>✦ CLICK ANY COMMAND TO TRY IT</span><span>GIT FABLE / VOL. 01</span></div>
      </section>
    </div>
  );
}