import { INITIAL_STATS, INITIAL_BOSSES } from '../data/constants.js';
import { SaveSystem } from './saveSystem.js'; // ★ 방금 만든 세이브 시스템 불러오기

// 기존 로컬 스토리지 키값 (마이그레이션 용도)
const OLD_STORAGE_KEY = 'lifeGame_data';
// 현재 게임이 기본으로 사용할 슬롯 ID
const CURRENT_SLOT = 'auto';

export class GameState {
    constructor() {
        this.data = this.load();
    }

    load() {
        let parsed = null;

        // ★ 1. 새로운 SaveSystem에서 'auto' 슬롯 데이터 불러오기 시도
        const slotData = SaveSystem.load(CURRENT_SLOT);
        
        if (slotData && slotData.state) {
            parsed = slotData.state;
        } else {
            // ★ 2. 새 시스템에 데이터가 없다면, 예전 버전의 데이터가 있는지 확인 (세이브파일 보호)
            const oldSaved = localStorage.getItem(OLD_STORAGE_KEY);
            if (oldSaved) {
                parsed = JSON.parse(oldSaved);
                // 예전 데이터를 찾아냈다면, 새로운 다중 슬롯 시스템의 'auto' 슬롯으로 복사해줍니다.
                SaveSystem.save(CURRENT_SLOT, '자동 저장 (구버전 복구)', parsed);
                console.log("✅ 구버전 세이브 데이터를 안전하게 새 시스템으로 이전했습니다!");
            }
        }

        // 불러온 데이터가 있다면 무결성(빈 값 채우기) 검사 후 반환
        if (parsed) {
            parsed.stats = { ...INITIAL_STATS, ...(parsed.stats || {}) };
            if (parsed.player && parsed.player.gem === undefined) {
                parsed.player.gem = 0;
            }
            return parsed;
        }
        
        // ★ 3. 저장된 데이터가 전혀 없다면 처음 시작하는 기본값 반환
        return {
            player: { level: 1, exp: 0, maxExp: 121, gold: 0, gem: 0 },
            stats: { ...INITIAL_STATS },
            bosses: { ...INITIAL_BOSSES },
            customActions: [
                {
                    id: 'preset_1', name: '가벼운 방 정리', time: 15, difficulty: 2, aversion: 4, 
                    isMandatory: true, stats: [{ key: 'focus', name: '집중력', value: 2 }],
                    expBase: Math.floor(15 * (2 / 10 + 1)), goldBase: 15 * 4 
                },
                {
                    id: 'preset_2', name: '독서 30분', time: 30, difficulty: 3, aversion: 2, 
                    isMandatory: false, stats: [{ key: 'intellect', name: '지식', value: 3 }],
                    expBase: Math.floor(30 * (3 / 10 + 1)), goldBase: 30 * 2 
                }
            ], 
            logs: []
        };
    }

    save() {
        // ★ 기존 localStorage 직접 접근 대신 SaveSystem을 통해 'auto' 슬롯에 저장합니다.
        SaveSystem.save(CURRENT_SLOT, '자동 저장', this.data);
    }

    // (아래 update와 get 메서드는 기존 코드 그대로 유지)
    update(updater) { 
        updater(this.data); 
        this.save(); 
    }
    
    get() { 
        return this.data; 
    }
}

export const state = new GameState();