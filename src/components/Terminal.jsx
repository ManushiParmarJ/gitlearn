export default function Terminal({ value, onChange, onRun, output }) {
  function submit(event) {
    event.preventDefault();
    onRun(value);
  }

  return (
    <section className="terminal-card" aria-label="Interactive Git terminal">
      <div className="terminal-titlebar">
        <div className="window-dots"><i /><i /><i /></div>
        <span className="terminal-name">STORYBOOK TERMINAL</span>
        <span className="terminal-live"><i /> SIMULATED</span>
      </div>
      <div className="terminal-body">
        <div className="terminal-project"><span>~/my-little-project</span><span className="terminal-branch">⑂ main</span></div>
        <div className="terminal-output" aria-live="polite">
          {output.map((line, index) => <div className="output-line" key={`${index}-${line}`}>{line}</div>)}
        </div>
        <form className="terminal-form" onSubmit={submit}>
          <span className="prompt-mark">❯</span>
          <input
            value={value}
            onChange={event => onChange(event.target.value)}
            aria-label="Enter a Git command"
            placeholder="try: git status"
            autoComplete="off"
            spellCheck="false"
          />
          <button type="submit" className="run-button">Run <span>↵</span></button>
        </form>
      </div>
      <div className="terminal-foot"><span>✦ Your commands run in a safe, local simulation.</span><span>NO REPO REQUIRED</span></div>
    </section>
  );
}