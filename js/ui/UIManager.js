import { eventBus } from '../core/eventBus.js';
import { state } from '../core/gameState.js';

export class UIManager {
    constructor() {
        this.els = {};
    }
    
    init() {
        // 1. 요소 찾기
        this.els = {
            level: document.getElementById('player-level'),
            exp: document.getElementById('player-exp'),
            maxExp: document.getElementById('player-max-exp'),
            expBar: document.getElementById('exp-bar'),
            gold: document.getElementById('player-gold'),
            statsList: document.getElementById('stats-list'),
            taskForm: document.getElementById('custom-task-form'),
            actionContainer: document.getElementById('action-button-container') || document.getElementById('todo-container'),
            previewReward: document.getElementById('preview-reward'),
            toggleBtn: document.getElementById('toggle-form-btn'),
            formWrapper: document.getElementById('task-form-wrapper')
        };

        // ... (init 내 actionContainer 클릭 이벤트 내부)
        this.els.actionContainer.addEventListener('click', (e) => {
            // 삭제 버튼 처리
            if (e.target.classList.contains('btn-delete')) {
                const actionId = e.target.getAttribute('data-action');
                if (confirm('정말로 삭제하시겠습니까?')) {
                    // 삭제 로직 호출 (actionSystem 인스턴스가 있다면 호출, 혹은 직접 실행)
                    // ActionSystem을 참조하고 있다면 아래와 같이, 
                    // 아니라면 간단히 여기서 state.update로 삭제할 수도 있습니다.
                    state.update(data => {
                        const index = data.customActions.findIndex(a => a.id === actionId);
                        if (index !== -1) data.customActions.splice(index, 1);
                    });
                    eventBus.emit('STATE_UPDATED', state.get());
                }
            }
            
            // 완료 버튼 처리 (기존 코드)
            const btn = e.target.closest('.complete-btn');
            // ...
        });

        // 2. 스탯 동적 추가/삭제
        const addStatBtn = document.getElementById('btn-add-stat');
        const statContainer = document.getElementById('dynamic-stat-container');

        if (addStatBtn && statContainer) {
            statContainer.addEventListener('click', (e) => {
                if (e.target.classList.contains('btn-remove-stat')) {
                    e.target.closest('.dynamic-stat-row').remove();
                }
            });

            addStatBtn.addEventListener('click', () => {
                const row = document.createElement('div');
                row.className = 'dynamic-stat-row';
                row.innerHTML = `
                    <input type="text" class="stat-search-input" list="stat-list" placeholder="스탯 검색 (예: 지식)">
                    <input type="number" class="stat-val-input" min="1" placeholder="성장치">
                    <button type="button" class="btn-remove-stat">X</button>
                `;
                statContainer.appendChild(row);
            });
        }

        // 3. 폼 접기/펴기 토글
        if (this.els.toggleBtn && this.els.formWrapper) {
            this.els.toggleBtn.addEventListener('click', () => {
                this.els.formWrapper.classList.toggle('form-hidden');
                if (this.els.formWrapper.classList.contains('form-hidden')) {
                    this.els.toggleBtn.textContent = '➕ To-Do 추가하기';
                } else {
                    this.els.toggleBtn.textContent = '➖ 닫기';
                }
            });
        }

        // 4. 실시간 보상 계산
        if (this.els.taskForm && this.els.previewReward) {
            this.els.taskForm.addEventListener('input', () => {
                const time = parseInt(document.getElementById('task-time')?.value, 10) || 0;
                const diffRadio = document.querySelector('input[name="task-diff"]:checked');
                const diff = diffRadio ? parseInt(diffRadio.value, 10) : 1;
                const avRadio = document.querySelector('input[name="task-aversion"]:checked');
                const aversion = avRadio ? parseInt(avRadio.value, 10) : 1;

                const calculatedExp = Math.floor(time * (diff / 10 + 1));
                const calculatedGold = Math.floor(time * aversion);

                this.els.previewReward.innerHTML = `
                    예상 보상: <span class="exp-text">+${calculatedExp} EXP</span> | <span class="gold-text">+${calculatedGold} Gold</span>
                `;
            });
        }

        // 5. 투두 추가 폼 제출
        if (this.els.taskForm) {
            this.els.taskForm.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const name = document.getElementById('task-name')?.value || '무명 행동';
                const time = parseInt(document.getElementById('task-time')?.value, 10) || 0;
                
                const statNameMap = {
                    '지식': 'intellect', '체력': 'stamina', '집중력': 'focus',
                    '창의성': 'creativity', '사회성': 'social', '실행력': 'execution', '안정감': 'stability'
                };

                const customStats = [];
                document.querySelectorAll('.dynamic-stat-row').forEach(row => {
                    const statName = row.querySelector('.stat-search-input').value.trim();
                    const val = parseFloat(row.querySelector('.stat-val-input').value);
                    
                    if (statName && val > 0) {
                        const statKey = statNameMap[statName] || statName;
                        customStats.push({ key: statKey, name: statName, value: val });
                    }
                });
                
                const diffRadio = document.querySelector('input[name="task-diff"]:checked');
                const diff = diffRadio ? parseInt(diffRadio.value, 10) : 1;
                
                const avRadio = document.querySelector('input[name="task-aversion"]:checked');
                const aversion = avRadio ? parseInt(avRadio.value, 10) : 1;
                
                const repInterval = document.getElementById('task-rep-interval')?.value || null;
                const repCountInput = document.getElementById('task-rep-count');
                const repCount = repCountInput && repCountInput.value ? parseInt(repCountInput.value, 10) : null;
                
                const mandatoryCheck = document.getElementById('task-mandatory');
                const isMandatory = mandatoryCheck ? mandatoryCheck.checked : false;

                const calculatedExp = Math.floor(time * (diff / 10 + 1));
                const calculatedGold = Math.floor(time * aversion);

                const newAction = {
                    id: 'task_' + Date.now(),
                    name, time, difficulty: diff, aversion, isMandatory,
                    repeat: { interval: repInterval, count: repCount },
                    stats: customStats,
                    expBase: calculatedExp,
                    goldBase: calculatedGold
                };

                state.update(data => { data.customActions.push(newAction); });
                eventBus.emit('STATE_UPDATED', state.get());
                this.els.taskForm.reset();

                if (this.els.previewReward) {
                    this.els.previewReward.innerHTML = '예상 보상: <span class="exp-text">0 EXP</span> | <span class="gold-text">0 Gold</span>';
                }
            });
        }

        // 6. 플레이어 정보 모달 및 스탯 추가 로직
        const btnInfo = document.getElementById('btn-player-info');
        const modalOverlay = document.getElementById('player-info-modal');
        const btnCloseInfo = document.getElementById('btn-close-info');
        const btnAddNewStat = document.getElementById('btn-add-new-stat');
        const newStatInput = document.getElementById('new-stat-name-input');

        if (btnInfo && modalOverlay) {
            btnInfo.addEventListener('click', () => {
                modalOverlay.classList.remove('modal-hidden');
            });
            btnCloseInfo.addEventListener('click', () => {
                modalOverlay.classList.add('modal-hidden');
            });
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    modalOverlay.classList.add('modal-hidden');
                }
            });
        }

        if (btnAddNewStat && newStatInput) {
            btnAddNewStat.addEventListener('click', () => {
                const statName = newStatInput.value.trim();
                if (statName) {
                    state.update(data => {
                        if (!data.stats[statName]) {
                            data.stats[statName] = { name: statName, value: 0 };
                        }
                    });
                    eventBus.emit('STATE_UPDATED', state.get());
                    newStatInput.value = ''; 
                }
            });
        }

        // 7. 완료 버튼 클릭 처리 (1초 뒤집기 연출)
        if (this.els.actionContainer) {
            this.els.actionContainer.addEventListener('click', (e) => {
                const btn = e.target.closest('.complete-btn');
                if (btn && !btn.disabled) {
                    const actionId = btn.getAttribute('data-action');
                    const cardInner = btn.closest('.card-inner');

                    btn.disabled = true; 

                    if (cardInner) {
                        cardInner.classList.add('flipped');
                    }

                    setTimeout(() => {
                        eventBus.emit('ACTION_TRIGGERED', actionId);
                    }, 1300);
                }
            });
        }

        // 8. 전역 상태 업데이트 수신
        eventBus.on('STATE_UPDATED', (stateData) => this.render(stateData));
    }

    render(data) {
        if (this.els.level) this.els.level.textContent = data.player.level;
        if (this.els.exp) this.els.exp.textContent = Math.floor(data.player.exp);
        if (this.els.maxExp) this.els.maxExp.textContent = data.player.maxExp;
        if (this.els.gold) this.els.gold.textContent = data.player.gold; 
        if (this.els.expBar) this.els.expBar.style.width = `${(data.player.exp / data.player.maxExp) * 100}%`;

        if (this.els.actionContainer) {
            this.els.actionContainer.innerHTML = data.customActions.map(action => {
                let repeatText = '';
                if (action.repeat && action.repeat.count) {
                    repeatText = `(남은 횟수: ${action.repeat.count}회)`;
                }

                let statsHTML = '';
                if (action.stats && action.stats.length > 0) {
                    const statStrings = action.stats.map(s => `[${s.name} +${s.value}]`);
                    statsHTML = `<div style="margin-top: 6px; font-size: 0.85rem; color: #0284c7; font-weight: bold;">
                                    ${statStrings.join(', ')}
                                 </div>`;
                }

                return `
                <div class="todo-card" id="card-${action.id}">
                    <div class="card-inner">
                        <div class="card-front">
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <strong><span style="color: #16a34a; margin-right: 4px;">[ ${action.name} ]</span> ${action.isMandatory ? '⭐' : ''}</strong>
                                <span style="font-size: 0.8rem; color: #ea580c; font-weight: bold;">${repeatText}</span>
                            </div>
                            <div style="font-size: 0.8rem; color: #666; margin-top: 4px;">
                                ⏱️ ${action.time}분 | 🔼 ${action.expBase} EXP | 💰 ${action.goldBase} G
                            </div>
                            ${statsHTML} 
                            <button class="complete-btn" data-action="${action.id}" style="margin-top: 8px; width: 100%; padding: 10px; background: #22c55e; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">
                                완료하기
                            <button class="btn-delete" data-action="${action.id}">✕</button>
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                            </div>
                            </button>
                        </div>
                        <div class="card-back">
                            <h3 style="margin: 0; color: #15803d; font-size: 1.1rem; text-align: center; word-break: keep-all;">
                                🎉 [ ${action.name} ] 완료! 🎉
                            </h3>
                            <p style="margin: 4px 0 0 0; color: #166534; font-weight: bold;">+${action.expBase} EXP</p>
                            <p style="margin: 0; color: #ca8a04; font-weight: bold;">+${action.goldBase} Gold</p>
                        </div>
                    </div>
                </div>`;
            }).join('');
        }
        
        if (this.els.statsList) {
            this.els.statsList.innerHTML = Object.values(data.stats).map(stat => 
                `<li class="stat-row"><span>${stat.name}</span> <span>${stat.value.toFixed(1)}</span></li>`
            ).join('');
        }

        // 모달 내 스탯 목록 렌더링
        const fullStatsList = document.getElementById('full-stats-list');
        if (fullStatsList) {
            fullStatsList.innerHTML = Object.values(data.stats).map(stat => 
                `<li>
                    <span>${stat.name}</span> 
                    <span style="color: #0ea5e9;">${stat.value.toFixed(1)}</span>
                </li>`
            ).join('');
        }

        // ★ 해결!: 폼 입력창의 스탯 검색(datalist) 목록도 실시간 동기화
        const statListDatalist = document.getElementById('stat-list');
        if (statListDatalist) {
            statListDatalist.innerHTML = Object.values(data.stats).map(stat => 
                `<option value="${stat.name}"></option>`
            ).join('');
        }
    }
}