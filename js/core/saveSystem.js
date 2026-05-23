// js/core/saveSystem.js

const SAVE_KEY = "lifeGame_saves"; // ★ LifeGame 전용 키로 변경

export const SaveSystem = {
    getAll() {
        return JSON.parse(localStorage.getItem(SAVE_KEY) || "{}");
    },
    setAll(data) {
        localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    },
    save(slotId, slotName, state) {
        if (!slotId) return false;
        const saves = this.getAll();
        saves[slotId] = {
            name: slotName || saves[slotId]?.name || "이름 없는 슬롯",
            savedAt: Date.now(),
            state: JSON.parse(JSON.stringify(state)) // 깊은 복사로 원본 데이터 오염 방지
        };
        this.setAll(saves);
        return true;
    },
    load(slotId) {
        const slot = this.getAll()[slotId];
        if (!slot) return null;
        return {
            ...slot,
            state: JSON.parse(JSON.stringify(slot.state))
        };
    },

    // 1️⃣ [개별] 특정 슬롯 하나만 암호화 (복사)
    exportSaveCode: function(slotId) {
        const saves = this.getAll();
        if (!saves[slotId]) return null;
        return btoa(encodeURIComponent(JSON.stringify(saves[slotId])));
    },

    // 2️⃣ [개별] 특정 슬롯 하나에만 복호화 (붙여넣기)
    importSaveCode: function(slotId, base64Code) {
        try {
            const decodedString = decodeURIComponent(atob(base64Code));
            const saveData = JSON.parse(decodedString);
            if (!saveData || !saveData.state || !saveData.name) throw new Error("데이터 오류");
            
            const saves = this.getAll();
            saves[slotId] = saveData;
            this.setAll(saves);
            return true;
        } catch (e) {
            console.error("개별 세이브 복구 실패:", e);
            return false;
        }
    },

    // 3️⃣ [전체] 모든 세이브 데이터를 한 번에 암호화 (묶음 복사)
    exportAllSaveCode: function() {
        const saves = localStorage.getItem(SAVE_KEY);
        if (!saves || saves === '{}') return null;
        return btoa(encodeURIComponent(saves));
    },

    // 4️⃣ [전체] 모든 세이브 데이터를 통째로 덮어쓰기 (묶음 붙여넣기)
    importAllSaveCode: function(base64Code) {
        try {
            const decodedString = decodeURIComponent(atob(base64Code));
            const saveData = JSON.parse(decodedString);
            if (!saveData || typeof saveData !== 'object') throw new Error("데이터 오류");
            
            this.setAll(saveData);
            return true;
        } catch (e) {
            console.error("전체 세이브 복구 실패:", e);
            return false;
        }
    },

    // 5️⃣ 삭제 로직
    deleteSave: function(slotId) {
        const saves = this.getAll();
        if (saves && saves[slotId]) {
            delete saves[slotId];
            this.setAll(saves);
            return true;
        }
        return false;
    }
};

// 개발자 도구(콘솔)에서 수동으로 테스트해볼 수 있도록 전역 객체에 연결
window.SaveSystem = SaveSystem;