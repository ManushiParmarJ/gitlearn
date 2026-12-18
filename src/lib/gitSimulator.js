export function createInitialGitState() {
  return {
    initialized: false,
    branch: 'main',
    branches: ['main'],
    files: [
      { name: 'file.py', kind: 'python', status: 'modified', staged: false },
      { name: 'README.md', kind: 'markdown', status: 'untracked', staged: false },
      { name: 'styles.css', kind: 'css', status: 'clean', staged: false }
    ],
    commits: [],
    remote: null,
    stashed: false,
    stashEntry: [],
    tags: [],
    lastOutput: ['Your project is waiting. Try `git status` to see what’s here.']
  };
}

function response(state, lines, changes = {}) {
  return { ...state, ...changes, lastOutput: lines };
}

function fileLines(state) {
  const changed = state.files.filter(file => file.status !== 'clean' || file.staged);
  if (!changed.length) return ['nothing to commit, working tree clean'];
  return changed.map(file => `${file.staged ? '✓ staged' : file.status === 'untracked' ? '? untracked' : 'M modified'}  ${file.name}`);
}

export function simulateGitCommand(state, input) {
  const command = input.trim().replace(/\s+/g, ' ');
  if (!command) return response(state, ['Type a Git command to begin.']);
  if (!/^git(?:\s|$)/.test(command)) return response(state, ['This little terminal only understands Git commands. Try one that starts with `git`.']);

  if (command === 'git init') {
    if (state.initialized) return response(state, ['Reinitialized existing Git repository.']);
    return response(state, ['Initialized empty Git repository in ./story/.git/'], { initialized: true });
  }
  if (command === 'git status') {
    const header = state.initialized
      ? `On branch ${state.branch}${state.remote ? ` · origin → ${state.remote}` : ''}`
      : 'Not a git repository yet. Start with `git init`.';
    return response(state, [header, ...fileLines(state)]);
  }
  if (command === 'git add .') {
    if (!state.initialized) return response(state, ['Not a git repository. Run `git init` first.']);
    const files = state.files.map(file => file.status === 'clean' ? file : { ...file, staged: true });
    return response(state, ['All changes are waiting in the staging area.'], { files });
  }
  const addFile = command.match(/^git add (.+)$/);
  if (addFile) {
    if (!state.initialized) return response(state, ['Not a git repository. Run `git init` first.']);
    const target = addFile[1].replace(/^["']|["']$/g, '');
    const files = state.files.map(file => file.name === target ? { ...file, staged: true } : file);
    if (!files.some(file => file.name === target)) return response(state, [`Could not find ${target} in this story.`]);
    return response(state, [`${target} is staged and ready for its close-up.`], { files });
  }
  const commitMatch = command.match(/^git commit -m (.+)$/);
  if (commitMatch) {
    if (!state.initialized) return response(state, ['Not a git repository. Run `git init` first.']);
    const staged = state.files.some(file => file.staged);
    if (!staged) return response(state, ['Nothing staged yet. Use `git add` before making a commit.']);
    const message = commitMatch[1].replace(/^["']|["']$/g, '');
    const hash = (state.commits.length + 1).toString(16).padStart(7, '0');
    const commit = {
      hash,
      message,
      branch: state.branch,
      files: state.files.filter(file => file.staged).map(file => file.name)
    };
    const files = state.files.map(file => file.staged
      ? { ...file, status: 'clean', staged: false }
      : file);
    return response(state, [`[${state.branch} ${hash}] ${message}`, `${state.files.filter(file => file.staged).length} file(s) committed`], {
      files,
      commits: [...state.commits, commit]
    });
  }
  if (command === 'git log --oneline' || command === 'git log') {
    return response(state, state.commits.length
      ? state.commits.slice().reverse().map(commit => `${commit.hash} ${commit.message}`)
      : ['No commits yet. Your first snapshot is just around the corner.']);
  }
  if (command === 'git diff' || command.startsWith('git diff ')) {
    const dirty = state.files.filter(file => file.status !== 'clean' || file.staged);
    return response(state, dirty.length
      ? dirty.flatMap(file => [`diff -- ${file.name}`, '- an earlier draft', '+ the next version is taking shape'])
      : ['No changes to show. The page is quiet for now.']);
  }
  if (command === 'git remote -v') {
    return response(state, state.remote
      ? [`origin  ${state.remote} (fetch)`, `origin  ${state.remote} (push)`]
      : ['No remote repositories connected yet.']);
  }
  const remoteAdd = command.match(/^git remote add (\S+) (.+)$/);
  if (remoteAdd) return response(state, [`Connected ${remoteAdd[1]} → ${remoteAdd[2]}`], { remote: remoteAdd[2] });
  const remoteSet = command.match(/^git remote set-url \S+ (.+)$/);
  if (remoteSet) return response(state, [`Remote now points to ${remoteSet[1]}`], { remote: remoteSet[1] });
  if (/^git remote remove \S+$/.test(command)) return response(state, ['Remote disconnected. Your local story is safe.'], { remote: null });
  const rename = command.match(/^git branch -M (\S+)$/);
  if (rename) return response(state, [`Renamed current branch to ${rename[1]}.`], {
    branch: rename[1],
    branches: state.branches.map(branch => branch === state.branch ? rename[1] : branch),
    commits: state.commits.map(commit => commit.branch === state.branch ? { ...commit, branch: rename[1] } : commit)
  });
  if (command === 'git branch') return response(state, state.branches.map(branch => `${branch === state.branch ? '* ' : '  '}${branch}`));
  const createBranch = command.match(/^git branch (?!-)(\S+)$/);
  if (createBranch) {
    if (state.branches.includes(createBranch[1])) return response(state, [`Branch ${createBranch[1]} already exists.`]);
    return response(state, [`Created branch ${createBranch[1]}.`], { branches: [...state.branches, createBranch[1]] });
  }
  const switchBranch = command.match(/^git switch (-c )?(\S+)$/);
  if (switchBranch) {
    const [, create, name] = switchBranch;
    if (create && !state.branches.includes(name)) {
      return response(state, [`Switched to a new branch '${name}'.`], { branch: name, branches: [...state.branches, name] });
    }
    if (!state.branches.includes(name)) return response(state, [`Branch '${name}' does not exist. Try \`git switch -c ${name}\`.`]);
    return response(state, [`Switched to branch '${name}'.`], { branch: name });
  }
  const merge = command.match(/^git merge (\S+)$/);
  if (merge) {
    if (!state.branches.includes(merge[1])) return response(state, [`Branch '${merge[1]}' was not found.`]);
    const hash = (state.commits.length + 1).toString(16).padStart(7, '0');
    return response(state, [`Merged ${merge[1]} into ${state.branch}.`, `[${state.branch} ${hash}] Merge branch '${merge[1]}'`], {
      commits: [...state.commits, { hash, message: `Merge branch '${merge[1]}'`, branch: state.branch }]
    });
  }
  const deleteBranch = command.match(/^git branch -d (\S+)$/);
  if (deleteBranch) {
    if (deleteBranch[1] === state.branch) return response(state, ['You cannot delete the branch you are standing on.']);
    return response(state, [`Deleted branch ${deleteBranch[1]}.`], { branches: state.branches.filter(branch => branch !== deleteBranch[1]) });
  }
  const restoreStaged = command.match(/^git restore --staged (\S+)$/);
  if (restoreStaged) {
    const files = state.files.map(file => file.name === restoreStaged[1] ? { ...file, staged: false } : file);
    return response(state, [`${restoreStaged[1]} moved out of staging. Its changes are still safe.`], { files });
  }
  const restore = command.match(/^git restore (\S+)$/);
  if (restore) {
    const files = state.files.map(file => file.name === restore[1] ? { ...file, status: 'clean' } : file);
    return response(state, [`Discarded unstaged changes in ${restore[1]}.`], { files });
  }
  if (command === 'git reset --hard HEAD~1') {
    return response(state, ['Careful: --hard permanently discards uncommitted changes. This sandbox will not run it.']);
  }
  if (command === 'git reset --soft HEAD~1' || command === 'git reset --mixed HEAD~1') {
    if (!state.commits.length) return response(state, ['There is no commit to move back from.']);
    const soft = command.includes('--soft');
    const lastCommit = state.commits[state.commits.length - 1];
    const commits = state.commits.slice(0, -1);
    const files = state.files.map(file => ({ ...file, staged: soft && file.status !== 'clean' }));
    const restoredFiles = files.map(file => lastCommit.files?.includes(file.name)
      ? { ...file, status: 'modified', staged: soft }
      : file);
    return response(state, [soft ? 'Moved back one commit. Its changes are still staged.' : 'Moved back one commit. Its changes are now unstaged.'], { commits, files: restoredFiles });
  }
  const revert = command.match(/^git revert (\S+)$/);
  if (revert) {
    const hash = (state.commits.length + 1).toString(16).padStart(7, '0');
    const commit = { hash, message: `Revert ${revert[1]}`, branch: state.branch, files: [] };
    return response(state, [`Created a new commit that reverses ${revert[1]}.`, `[${state.branch} ${hash}] ${commit.message}`], { commits: [...state.commits, commit] });
  }
  if (command === 'git stash') {
    const stashEntry = state.files
      .filter(file => file.status === 'modified' || file.staged)
      .map(file => ({ name: file.name, status: file.status, staged: file.staged }));
    if (!stashEntry.length) return response(state, ['No tracked changes to save.']);
    const files = state.files.map(file => stashEntry.some(entry => entry.name === file.name)
      ? { ...file, status: 'clean', staged: false }
      : file);
    return response(state, ['Saved your tracked changes for later.'], { files, stashed: true, stashEntry });
  }
  if (command === 'git stash pop') {
    if (!state.stashed) return response(state, ['No saved changes to restore.']);
    const files = state.files.map(file => {
      const saved = state.stashEntry.find(entry => entry.name === file.name);
      return saved ? { ...file, status: saved.status, staged: saved.staged } : file;
    });
    return response(state, ['Restored your saved changes to the working tree.'], { files, stashed: false, stashEntry: [] });
  }
  if (command === 'git push') {
    if (!state.remote) return response(state, ['No remote connected. Add one with `git remote add origin URL`.']);
    if (!state.commits.length) return response(state, ['Nothing to push yet. Make a commit first.']);
    return response(state, [`Pushed ${state.commits.length} commit(s) to ${state.remote}. Your story is out in the world!`]);
  }
  if (command === 'git pull') return response(state, state.remote
    ? [`Fetched and integrated the latest chapters from ${state.remote}.`]
    : ['No remote connected. Add one with `git remote add origin URL`.']);
  if (command === 'git fetch') return response(state, state.remote
    ? [`Fetched updates from ${state.remote}. Your current branch has not changed.`]
    : ['No remote connected. Add one with `git remote add origin URL`.']);
  const clone = command.match(/^git clone (.+)$/);
  if (clone) return response(state, [`Cloned ${clone[1]} into a new local project. (Preview only)`]);
  if (command === 'git show') {
    const latest = state.commits[state.commits.length - 1];
    return response(state, latest ? [`commit ${latest.hash}`, `Branch: ${latest.branch}`, latest.message] : ['No commit to show yet.']);
  }
  const blame = command.match(/^git blame (\S+)$/);
  if (blame) return response(state, [`${blame[1]} — line 1  ${state.commits.at(-1)?.hash ?? 'working tree'}  A thoughtful developer`, 'This is a storybook preview of line history.']);
  const tag = command.match(/^git tag (\S+)$/);
  if (tag) return response(state, [`Created tag ${tag[1]}.`], { tags: [...state.tags, tag[1]] });
  if (command === 'git clean -n' || command === 'git clean -n -d') {
    const untracked = state.files.filter(file => file.status === 'untracked');
    return response(state, untracked.length ? untracked.map(file => `Would remove ${file.name}`) : ['Nothing untracked to preview.']);
  }
  if (command.startsWith('git clean')) return response(state, ['Use `git clean -n` to preview untracked files safely. This sandbox never deletes files.']);
  return response(state, ['That command is not in this adventure yet. Pick a chapter command to see it in action.']);
}