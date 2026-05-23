import { eventBus } from '../core/eventBus.js';
import { state } from '../core/gameState.js';

export class ActionSystem {
    init() {
        // UI(UIManager)에서 카드가 뒤집히고 1초 뒤에 보내는 이벤트를 수신합니다.
        eventBus.on('ACTION_TRIGGERED', (actionId) => this.processAction(actionId));
    }

    processAction(actionId) {
        let currentAction = null;

        // state.update를 통해 데이터를 안전하게 조작합니다.
        state.update(data => {
            // 1. 행동 찾기 (배열에서 삭제할 수도 있으므로 인덱스로 찾음)
            const actionIndex = data.customActions.findIndex(a => a.id === actionId);
            if (actionIndex === -1) return; 

            const action = data.customActions[actionIndex];
            currentAction = action;

            // 2. 보상 획득 (유저가 입력/계산된 수치 기준)
            data.player.exp += action.expBase;
            data.player.gold += action.goldBase;
            if (data.player.gem === undefined) data.player.gem = 0; 
            data.player.gem += 1;

            // 2. 레벨업 검사
// ...

            // 3. 완만한 레벨업 공식 적용 (121.2 * 현재 레벨)
            while (data.player.exp >= data.player.maxExp) {
                data.player.exp -= data.player.maxExp;
                data.player.level += 1;
                data.player.maxExp = Math.floor(121.2 * data.player.level);
                eventBus.emit('LEVEL_UP', data.player.level);
            }

            // 4. 연관 스탯 증가 (무한 확장 지원)
            if (action.stats && Array.isArray(action.stats)) {
                action.stats.forEach(statData => {
                    // ★ 유저가 완전히 새로운 스탯을 입력했다면? JSON 데이터에 즉석에서 창조!
                    if (!data.stats[statData.key]) {
                        data.stats[statData.key] = { 
                            name: statData.name, 
                            value: 0 
                        };
                    }
                    // 스탯 증가
                    data.stats[statData.key].value += statData.value; 
                });
            }

            // 5. 행동 로그 저장
            data.logs.push({ 
                actionId: action.id, 
                name: action.name, 
                gainedExp: action.expBase,
                gainedGold: action.goldBase,
                time: new Date().toISOString() 
            });

            // 6. 반복 횟수(repeat.count) 차감 및 카드 삭제 로직 병합
            let shouldKeep = false; 

            if (action.repeat) {
                // 횟수가 지정된 반복 행동인 경우
                if (action.repeat.count !== null && action.repeat.count > 0) {
                    action.repeat.count -= 1;
                    if (action.repeat.count > 0) {
                        shouldKeep = true; // 아직 횟수가 남았으므로 유지
                    }
                } 
                // 횟수 제한이 없는 무한 반복 행동인 경우
                else if (action.repeat.interval && action.repeat.count === null) {
                    shouldKeep = true;
                }
            }

            // 남길 이유가 없다면 배열에서 완전 삭제
            if (!shouldKeep) {
                data.customActions.splice(actionIndex, 1);
            }
        });

        // 7. 모든 데이터 조작이 끝난 후 시스템에 알림
        if (currentAction) {
            eventBus.emit('STATE_UPDATED', state.get());
            eventBus.emit('ACTION_COMPLETED', currentAction);
        }
    }

    deleteAction(actionId) {
        state.update(data => {
            const index = data.customActions.findIndex(a => a.id === actionId);
            if (index !== -1) {
                data.customActions.splice(index, 1);
            }
        });
        eventBus.emit('STATE_UPDATED', state.get());
    }
}