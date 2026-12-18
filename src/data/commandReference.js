export const commandReference = [
  { group: 'Everyday essentials', icon: '✳', commands: [
    ['git init', 'Initialize Git in a project'],
    ['git status', 'Check modified and untracked files'],
    ['git add .', 'Stage all changes'],
    ['git add file.py', 'Stage a specific file'],
    ['git commit -m "message"', 'Save staged changes as a commit'],
    ['git push', 'Upload changes to GitHub'],
    ['git pull', 'Download and integrate remote changes'],
    ['git clone URL', 'Download an existing repository'],
    ['git log --oneline', 'View commit history'],
    ['git diff', 'See code changes']
  ] },
  { group: 'Repository connections', icon: '⌁', commands: [
    ['git remote -v', 'View connected repositories'],
    ['git remote add origin URL', 'Connect a GitHub repository'],
    ['git remote remove origin', 'Disconnect a repository'],
    ['git remote set-url origin URL', 'Change the repository URL'],
    ['git branch -M main', 'Rename the current branch to main']
  ] },
  { group: 'Undo & recovery', icon: '↶', commands: [
    ['git restore file.py', 'Discard unstaged changes in a file'],
    ['git restore --staged file.py', 'Unstage a file'],
    ['git reset --soft HEAD~1', 'Undo last commit but keep staged changes'],
    ['git reset --mixed HEAD~1', 'Undo last commit and unstage changes'],
    ['git revert COMMIT_ID', 'Undo a commit safely with a new commit'],
    ['git stash', 'Temporarily save uncommitted changes'],
    ['git stash pop', 'Restore stashed changes']
  ] },
  { group: 'Branch management', icon: '⑂', commands: [
    ['git branch', 'List branches'],
    ['git branch feature-name', 'Create a branch'],
    ['git switch feature-name', 'Switch branches'],
    ['git switch -c feature-name', 'Create and switch branch'],
    ['git merge feature-name', 'Merge a branch into current branch'],
    ['git branch -d feature-name', 'Delete a merged branch']
  ] },
  { group: 'Beyond the basics', icon: '✦', commands: [
    ['git show', 'View latest commit details'],
    ['git fetch', 'Download remote updates without merging'],
    ['git diff main origin/main', 'Compare local and remote branches'],
    ['git blame file.py', 'See who modified each line'],
    ['git tag v1.0', 'Create a version tag'],
    ['git clean -n', 'Preview untracked files that can be deleted']
  ] }
];