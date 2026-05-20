export const GAME_CONFIG = {
    BASE_EXP_REQUIREMENT: 100,
    EXP_MULTIPLIER: 1.5
};

// js/data/constants.js 내부 (예시)
export const INITIAL_STATS = {
    intellect: { name: '지식', value: 0 },
    stamina: { name: '체력', value: 0 },
    focus: { name: '집중력', value: 0 },
    creativity: { name: '창의성', value: 0 },
    social: { name: '사회성', value: 0 },
    execution: { name: '실행력', value: 0 },
    stability: { name: '안정감', value: 0 }
};
// ... (아래 보스 설정 등은 그대로 유지) ...

export const ACTIONS = {
    study: { id: 'study', name: '독서/공부', duration: 30, expBase: 20, stats: ['intellect', 'focus'] },
    exercise: { id: 'exercise', name: '운동', duration: 60, expBase: 35, stats: ['stamina'] },
    work: { id: 'work', name: '프로젝트 작업', duration: 120, expBase: 50, stats: ['creativity', 'focus'] }
};

export const INITIAL_BOSSES = {
    exam: { id: 'exam', name: '자격증 합격', maxHp: 1000, currentHp: 1000, weakness: ['study', 'focus'] }
};