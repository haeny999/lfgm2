import { INITIAL_STATS, INITIAL_BOSSES } from '../data/constants.js';

// 로컬 스토리지에 저장될 키값
const STORAGE_KEY = 'lifeGame_data';

export class GameState {
    constructor() {
        // 게임 시작 시 로컬 스토리지에서 데이터를 불러옵니다.
        this.data = this.load();
    }

    load() {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            const parsed = JSON.parse(saved);
            // 기존 세이브 파일에 없는 새로운 기본 스탯이 추가되었을 경우를 대비한 병합(Merge) 방어 코드
            parsed.stats = { ...INITIAL_STATS, ...(parsed.stats || {}) };
            return parsed;
        }
        
        // 저장된 데이터가 없다면(처음 플레이 시) 아래의 기본값과 프리셋으로 시작합니다.
        return {
            player: { level: 1, exp: 0, maxExp: 121, gold: 0 }, 
            stats: { ...INITIAL_STATS }, // constants.js에서 가져온 0 스탯 적용
            bosses: { ...INITIAL_BOSSES },
            customActions: [
                {
                    id: 'preset_1',
                    name: '가벼운 방 정리',
                    time: 15,
                    difficulty: 2,
                    aversion: 4, 
                    isMandatory: true,
                    // ★ 이전의 문자열 배열(['focus']) 대신 새로운 객체 배열 형식으로 변경!
                    stats: [{ key: 'focus', name: '집중력', value: 2 }],
                    expBase: Math.floor(15 * (2 / 10 + 1)), 
                    goldBase: 15 * 4 
                },
                {
                    id: 'preset_2',
                    name: '독서 30분',
                    time: 30,
                    difficulty: 3,
                    aversion: 2, 
                    isMandatory: false,
                    // ★ 새로운 객체 배열 형식으로 변경!
                    stats: [{ key: 'intellect', name: '지식', value: 3 }],
                    expBase: Math.floor(30 * (3 / 10 + 1)), 
                    goldBase: 30 * 2 
                }
            ], 
            logs: []
        };
    }

    save() {
        // 현재 상태를 브라우저에 저장
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    }

    update(updater) { 
        updater(this.data); 
        this.save(); // 데이터가 변경될 때마다 자동으로 브라우저에 저장!
    }
    
    get() { 
        return this.data; 
    }
}

export const state = new GameState();