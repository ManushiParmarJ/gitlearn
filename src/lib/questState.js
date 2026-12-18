export function createQuestState(completed = []) {
  return { completed: [...new Set(completed)] };
}

export function completeChapter(quest, chapterId) {
  return createQuestState([...quest.completed, chapterId]);
}

export function getQuestProgress(quest, totalChapters) {
  const completed = Math.min(quest.completed.length, totalChapters);
  return {
    completed,
    total: totalChapters,
    percent: totalChapters ? Math.round((completed / totalChapters) * 100) : 0
  };
}