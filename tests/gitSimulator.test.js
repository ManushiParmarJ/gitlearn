import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialGitState, simulateGitCommand } from '../src/lib/gitSimulator.js';

function run(state, command) {
  return simulateGitCommand(state, command);
}

test('stages and commits selected files, then reports a clean tree', () => {
  let state = createInitialGitState();
  state = run(state, 'git init');
  state = run(state, 'git add file.py');
  assert.equal(state.files.find(file => file.name === 'file.py').staged, true);
  assert.equal(state.files.find(file => file.name === 'README.md').staged, false);

  state = run(state, 'git commit -m "first page"');
  assert.equal(state.commits.length, 1);
  assert.equal(state.commits[0].message, 'first page');
  assert.equal(state.files.find(file => file.name === 'file.py').status, 'clean');
  const status = run(state, 'git status').lastOutput.join('\n');
  assert.match(status, /untracked  README\.md/);
  assert.doesNotMatch(status, /file\.py/);
});

test('soft reset restores the previous commit changes to staging', () => {
  let state = createInitialGitState();
  state = run(state, 'git init');
  state = run(state, 'git add .');
  state = run(state, 'git commit -m "save the opening"');
  state = run(state, 'git reset --soft HEAD~1');

  assert.equal(state.commits.length, 0);
  assert.equal(state.files.find(file => file.name === 'file.py').staged, true);
  assert.equal(state.files.find(file => file.name === 'README.md').staged, true);
});

test('mixed reset restores committed files as unstaged changes', () => {
  let state = createInitialGitState();
  state = run(state, 'git init');
  state = run(state, 'git add file.py');
  state = run(state, 'git commit -m "save a draft"');
  state = run(state, 'git reset --mixed HEAD~1');

  assert.equal(state.files.find(file => file.name === 'file.py').status, 'modified');
  assert.equal(state.files.find(file => file.name === 'file.py').staged, false);
});

test('stash leaves untracked files alone and restores tracked edits', () => {
  let state = createInitialGitState();
  state = run(state, 'git stash');

  assert.equal(state.files.find(file => file.name === 'file.py').status, 'clean');
  assert.equal(state.files.find(file => file.name === 'README.md').status, 'untracked');

  state = run(state, 'git stash pop');
  assert.equal(state.files.find(file => file.name === 'file.py').status, 'modified');
});

test('the destructive hard reset is warned about but never applied', () => {
  const state = createInitialGitState();
  const next = run(state, 'git reset --hard HEAD~1');
  assert.deepEqual(next.files, state.files);
  assert.match(next.lastOutput.join('\n'), /permanently discards/);
});

test('branch and remote commands update the simulated repository', () => {
  let state = run(createInitialGitState(), 'git branch feature-notes');
  state = run(state, 'git switch feature-notes');
  state = run(state, 'git remote add origin https://github.com/example/story.git');

  assert.equal(state.branch, 'feature-notes');
  assert.equal(state.remote, 'https://github.com/example/story.git');
  assert.match(run(state, 'git remote -v').lastOutput[0], /origin/);
});