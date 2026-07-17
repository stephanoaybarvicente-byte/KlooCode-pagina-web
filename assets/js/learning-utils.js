// Funciones utilitarias relacionadas con la evaluación y niveles de aprendizaje.
export function normalizeCodeAnswer(value) {
  // Normaliza una respuesta de código para comparar ignorando mayúsculas y espacios extra.
  return String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function getLevelLabel(level) {
  const labels = {
    principiante: 'Principiante',
    intermedio: 'Intermedio',
    avanzado: 'Avanzado'
  };
  return labels[level] || 'Nivel';
}

export function getLevelCompletionPercent(topics, completedTopicNames) {
  // Calcula el porcentaje de temas completados dentro de una lista.
  if (!topics.length) return 100;
  const completed = topics.filter((topic) => completedTopicNames.includes(topic.name)).length;
  return Math.round((completed / topics.length) * 100);
}

export function isLevelUnlocked(levelIndex, levelProgresses) {
  // Desbloquea un nivel si el nivel anterior alcanza >= 60%.
  if (levelIndex === 0) return true;
  return (levelProgresses[levelIndex - 1] || 0) >= 60;
}
