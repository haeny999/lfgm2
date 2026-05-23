import { eventBus } from '../core/eventBus.js';
import { state } from '../core/gameState.js';
import { audioManager } from '../core/audioManager.js';
import { SaveSystem } from '../core/saveSystem.js';

export class UIManager {
    constructor() {
        this.els = {};
        this.isStatEditing = false;
        this.editingActionId = null;
        this.isCompactMode = false;
        this.expandedCards = new Set();
    }
    
    init() {
        document.body.addEventListener('click', (e) => {
            // 1. 사운드 재생
            if (e.target.closest('button, .radio-group label, .checkbox-label')) {
                audioManager.playClick();
            }

            // 2. 백업/설정 모달 열기
            if (e.target.id === 'btn-open-save-modal') {
                this.els.saveModal.classList.remove('modal-hidden');
                this.renderSaveSlots();
            }

            // 3. 백업/설정 모달 닫기
            if (e.target.id === 'btn-close-save-modal') {
                this.els.saveModal.classList.add('modal-hidden');
            }

            // 4. 새로 시작하기 (완전 초기화)
            if (e.target.id === 'btn-reset-game') {
                const confirm1 = confirm("⚠️ 모든 데이터가 삭제됩니다. 계속하시겠습니까?");
                if (confirm1) {
                    const confirm2 = prompt("초기화를 하려면 '초기화'를 입력하세요.");
                    if (confirm2 === "초기화") {
                        localStorage.removeItem('lifeGame_saves'); 
                        localStorage.removeItem('lifeGame_data'); 
                        location.reload();
                    }
                }
            }
        });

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
            formWrapper: document.getElementById('task-form-wrapper'),
            gem: document.getElementById('player-gem'), 
            statsList: document.getElementById('stats-list'),
            saveModal: document.getElementById('save-manager-modal'),
            openSaveModalBtn: document.getElementById('btn-open-save-modal'),
            closeSaveModalBtn: document.getElementById('btn-close-save-modal'),
            slotsContainer: document.getElementById('save-slots-container'),
            exportAllBtn: document.getElementById('btn-export-all-code'),
            importAllBtn: document.getElementById('btn-import-all-code'),
            importTextarea: document.getElementById('textarea-import-code'),
            resetGameBtn: document.getElementById('btn-reset-game')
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

            if (e.target.classList.contains('btn-edit-todo')) {
                    const actionId = e.target.getAttribute('data-action');
                    const action = state.get().customActions.find(a => a.id === actionId);
                    
                    if (action) {
                        this.editingActionId = actionId;
                        
                        // 폼 박스가 닫혀있다면 강제로 열기
                        this.els.formWrapper.classList.remove('form-hidden');
                        if (this.els.toggleBtn) this.els.toggleBtn.textContent = '➖ 닫기';
                        
                        // 폼 입력칸에 기존 데이터 세팅
                        document.getElementById('task-name').value = action.name;
                        document.getElementById('task-time').value = action.time;
                        
                        const diffRadio = document.getElementById(`diff${action.difficulty}`);
                        if (diffRadio) diffRadio.checked = true;
                        
                        const avRadio = document.getElementById(`av${action.aversion}`);
                        if (avRadio) avRadio.checked = true;
                        
                        if (document.getElementById('task-rep-interval')) {
                            document.getElementById('task-rep-interval').value = action.repeat.interval || '';
                        }
                        if (document.getElementById('task-rep-count')) {
                            document.getElementById('task-rep-count').value = action.repeat.count || '';
                        }
                        
                        const mandatoryCheck = document.getElementById('task-mandatory');
                        if (mandatoryCheck) mandatoryCheck.checked = action.isMandatory;
                        
                        // 영향 스탯 동적 추가 행 복구 세팅
                        const statContainer = document.getElementById('dynamic-stat-container');
                        if (statContainer) {
                            statContainer.innerHTML = ''; 
                            if (action.stats && action.stats.length > 0) {
                                action.stats.forEach(s => {
                                    const row = document.createElement('div');
                                    row.className = 'dynamic-stat-row';
                                    row.innerHTML = `
                                        <input type="text" class="stat-search-input" list="stat-list" value="${s.name}" placeholder="스탯 검색 (예: 지식)">
                                        <input type="number" class="stat-val-input" min="1" value="${s.value}" placeholder="성장치">
                                        <button type="button" class="btn-remove-stat">X</button>
                                    `;
                                    statContainer.appendChild(row);
                                });
                            }
                        }
                        
                        // 하단 등록 버튼의 문구를 '수정 완료'로 임시 변경
                        const submitBtn = this.els.taskForm.querySelector('.btn-submit');
                        if (submitBtn) submitBtn.textContent = 'To-Do 수정 완료';
                        
                        // 입력을 편하게 하도록 화면을 폼 위치로 부드럽게 스크롤
                        this.els.taskForm.scrollIntoView({ behavior: 'smooth' });
                    }
                    return;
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
                    '지식': 'intellect',
                    '창의성': 'creativity', '실행력': 'execution'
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

                const now = new Date();
                const dateStr = `${now.getMonth() + 1}/${now.getDate()}`;

                const newAction = {
                    id: this.editingActionId || 'task_' + Date.now(),
                    dateStr: this.editingActionId ? (state.get().customActions.find(a => a.id === this.editingActionId)?.dateStr || dateStr) : dateStr,
                    name, time, difficulty: diff, aversion, isMandatory,
                    repeat: { interval: repInterval, count: repCount },
                    stats: customStats,
                    expBase: calculatedExp,
                    goldBase: calculatedGold
                };

                state.update(data => { 
                if (this.editingActionId) {
                    // ★ [추가할 코드] 수정 모드일 때: 해당 투두 위치를 찾아 새로운 데이터로 교체
                    const index = data.customActions.findIndex(a => a.id === this.editingActionId);
                    if (index !== -1) data.customActions[index] = newAction;
                } else {
                    // 기존 등록 모드일 때: 배열에 새 투두 추가
                    data.customActions.push(newAction); 
                }
            });
                eventBus.emit('STATE_UPDATED', state.get());
                this.els.taskForm.reset();

                if (this.editingActionId) {
                this.editingActionId = null;
                const submitBtn = this.els.taskForm.querySelector('.btn-submit');
                if (submitBtn) submitBtn.textContent = 'To-Do 등록';
            }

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
        // ★ [추가할 코드] 스탯 편집 버튼 및 실시간 수정/삭제 이벤트 위임
        const btnEditMode = document.getElementById('btn-edit-mode');
        if (btnEditMode) {
            btnEditMode.addEventListener('click', () => {
                this.isStatEditing = !this.isStatEditing;
                btnEditMode.textContent = this.isStatEditing ? '완료' : '편집';
                btnEditMode.style.background = this.isStatEditing ? '#e0f2fe' : '#f1f5f9';
                btnEditMode.style.color = this.isStatEditing ? '#0369a1' : '#475569';
                // 화면 다시 그려서 입력창으로 전환
                eventBus.emit('STATE_UPDATED', state.get()); 
            });
        }

        // 모달 내 스탯 리스트 영역에서 일어나는 수정/삭제 실시간 감지
        const fullStatsListEl = document.getElementById('full-stats-list');
        if (fullStatsListEl) {
            // 1) 입력값 수정 시 데이터 실시간 동기화
            fullStatsListEl.addEventListener('input', (e) => {
                const target = e.target;
                const statKey = target.getAttribute('data-key');
                
                if (target.classList.contains('stat-edit-input-name')) {
                    const newName = target.value.trim();
                    if (newName) {
                        state.update(data => { if (data.stats[statKey]) data.stats[statKey].name = newName; });
                        // datalist 등 타 시스템 동기화를 위해 이벤트 전송 (단, 포커스 유지를 위해 render 내부에서 인풋 재생성은 방지해야 하므로 데이터만 우선 갱신)
                    }
                }
                
                if (target.classList.contains('stat-edit-input-val')) {
                    const newVal = parseFloat(target.value);
                    if (!isNaN(newVal)) {
                        state.update(data => { if (data.stats[statKey]) data.stats[statKey].value = newVal; });
                    }
                }
            });

            // 2) 인라인 삭제(X) 버튼 클릭 시 데이터 삭제
            fullStatsListEl.addEventListener('click', (e) => {
                if (e.target.classList.contains('btn-inline-delete-stat')) {
                    const statKey = e.target.getAttribute('data-key');
                    if (confirm(`'${statKey}' 스탯을 삭제하시겠습니까? `)) {
                        state.update(data => { delete data.stats[statKey]; });
                        eventBus.emit('STATE_UPDATED', state.get());
                    }
                }
            });
        }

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
        // 7. 완료 및 기타 카드 클릭 처리
        if (this.els.actionContainer) {
            this.els.actionContainer.addEventListener('click', (e) => {
                const card = e.target.closest('.todo-card');
                if (!card) return; // 카드가 아니면 무시

                const actionId = card.id.replace('card-', '');

                // 1) 요약 모드일 때 클릭 시 카드 확장 (개별 열기)
                if (this.isCompactMode && !this.expandedCards.has(actionId)) {
                    this.expandedCards.add(actionId);
                    eventBus.emit('STATE_UPDATED', state.get());
                    return;
                }

                // 2) 편집 버튼 클릭
                if (e.target.classList.contains('btn-edit-todo')) {
                    this.handleEdit(actionId); // 별도 함수로 분리 추천
                    return;
                }

                // 3) 삭제 버튼 클릭
                if (e.target.classList.contains('btn-delete')) {
                    this.handleDelete(actionId); // 별도 함수로 분리 추천
                    return;
                }
            
                // 4) 완료 버튼 클릭
                const btn = e.target.closest('.complete-btn');
                if (btn && !btn.disabled) {
                    btn.disabled = true; 
                    const cardInner = card.querySelector('.card-inner');
                    if (cardInner) cardInner.classList.add('flipped');

                    setTimeout(() => {
                        eventBus.emit('ACTION_TRIGGERED', actionId);
                    }, 1300);
                }
            });
        }

        if (this.els.openSaveModalBtn && this.els.saveModal) {
            // 모달 열기
            this.els.openSaveModalBtn.addEventListener('click', () => {
                this.els.saveModal.classList.remove('modal-hidden');
                this.renderSaveSlots(); // 슬롯 목록 새로고침
            });
            // 모달 닫기
            this.els.closeSaveModalBtn.addEventListener('click', () => {
                this.els.saveModal.classList.add('modal-hidden');
            });
        }

        const compactBtn = document.getElementById('btn-toggle-compact');
        if (compactBtn) {
            compactBtn.addEventListener('click', () => {
                this.isCompactMode = !this.isCompactMode;
                // ★ [수정] 아래 한 줄을 추가하여 버튼을 누를 때마다 펼쳐진 카드를 모두 닫습니다.
                this.expandedCards.clear(); 
                
                compactBtn.textContent = this.isCompactMode ? '⏏️' : '⏬';
                eventBus.emit('STATE_UPDATED', state.get());
            });
        }

        // 투두 컨테이너 클릭 이벤트 위임에 '카드 클릭' 기능 추가
        // 7. 완료 버튼 클릭 처리 (1초 뒤집기 연출 및 로직)
        if (this.els.actionContainer) {
            this.els.actionContainer.addEventListener('click', (e) => {
                // 1) 편집 버튼 클릭 시
                if (e.target.classList.contains('btn-edit-todo')) {
                    // ... (기존 수정 로직 유지)
                    return;
                }

                // 2) 삭제 버튼 클릭 시
                if (e.target.classList.contains('btn-delete')) {
                    // ... (기존 삭제 로직 유지)
                    return;
                }

                // 3) 완료 버튼 클릭 시 (★ 여기가 핵심!)
                const btn = e.target.closest('.complete-btn');
                if (btn) {
                    const actionId = btn.getAttribute('data-action');
                    const cardInner = btn.closest('.card-inner');

                    // 버튼 중복 클릭 방지
                    btn.disabled = true; 

                    // 카드가 존재하는지 확인 후 애니메이션 클래스 추가
                    if (cardInner) {
                        cardInner.classList.add('flipped');
                    } else {
                        // 만약 card-inner를 못 찾았다면 부모를 타고 올라가서 찾기
                        const parentCard = btn.closest('.todo-card');
                        if (parentCard) {
                            parentCard.querySelector('.card-inner')?.classList.add('flipped');
                        }
                    }

                    // 1.3초 후 데이터 처리 및 화면 갱신
                    setTimeout(() => {
                        eventBus.emit('ACTION_TRIGGERED', actionId);
                    }, 1300);
                }
            });
        }

        // 전체 코드로 내보내기 (텍스트 복사)
        if (this.els.exportAllBtn) {
            this.els.exportAllBtn.addEventListener('click', () => {
                const code = SaveSystem.exportAllSaveCode();
                if (!code) {
                    alert("내보낼 세이브 데이터가 없습니다. 먼저 게임을 플레이하세요!");
                    return;
                }
                navigator.clipboard.writeText(code).then(() => {
                    alert("📋 전체 세이브 코드가 클립보드에 복사되었습니다!\n메모장이나 카카오톡 등에 보관 후 기기를 변경할 때 사용하세요.");
                }).catch(() => {
                    alert("클립보드 복사에 실패했습니다. 수동으로 코드를 복사해 주세요.");
                });
            });
        }

        // 전체 코드로 가져오기 (텍스트 붙여넣기 덮어쓰기)
        if (this.els.importAllBtn) {
            this.els.importAllBtn.addEventListener('click', () => {
                const code = this.els.importTextarea.value.trim();
                if (!code) {
                    alert("가져올 코드를 입력창에 붙여넣어 주세요!");
                    return;
                }
                if (confirm("⚠️ 경고: 현재 기기의 모든 세이브 데이터가 입력한 데이터로 전면 덮어씌워집니다. 진행하시겠습니까?")) {
                    const success = SaveSystem.importAllSaveCode(code);
                    if (success) {
                        alert("🎉 데이터 복구가 완료되었습니다! 게임을 다시 시작합니다.");
                        location.reload(); // 데이터 동기화를 위해 웹페이지 새로고침
                    } else {
                        alert("❌ 잘못된 세이브 코드이거나 데이터가 오염되었습니다. 코드를 다시 확인하세요.");
                    }
                }
            });
        }

        // 슬롯 내부 컨테이너 클릭 처리 (이벤트 위임 - 저장 / 로드 / 삭제)
        if (this.els.slotsContainer) {
            this.els.slotsContainer.addEventListener('click', (e) => {
                const target = e.target;
                const slotId = target.getAttribute('data-slot');
                if (!slotId) return;

                // 1) 수동 저장 클릭
                if (target.classList.contains('btn-slot-save')) {
                    const slotName = prompt("슬롯 이름을 입력하세요 (예: 주말 플레이, 백업1):", `슬롯 ${slotId}`);
                    if (slotName !== null) {
                        // 현재 전역 gameState 데이터를 가져와 타겟 슬롯에 굽기
                        SaveSystem.save(slotId, slotName, state.get());
                        alert(`[슬롯 ${slotId}]에 현재 데이터가 성공적으로 저장되었습니다.`);
                        this.renderSaveSlots();
                    }
                }

                // 2) 데이터 불러오기 클릭
                if (target.classList.contains('btn-slot-load')) {
                    if (confirm(`[슬롯 ${slotId}] 데이터를 불러오시겠습니까?\n현재 진행 중인 자동 저장 데이터는 사라집니다.`)) {
                        const slotData = SaveSystem.load(slotId);
                        if (slotData && slotData.state) {
                            // 불러온 데이터를 메인 자동저장('auto') 슬롯에 덮어쓰고 새로고침
                            SaveSystem.save('auto', '자동 저장 (불러오기)', slotData.state);
                            alert("데이터를 성공적으로 불러왔습니다!");
                            location.reload();
                        }
                    }
                }

                // 3) 슬롯 삭제 클릭
                if (target.classList.contains('btn-slot-delete')) {
                    if (confirm(`정말로 [슬롯 ${slotId}] 데이터를 완전히 삭제하시겠습니까?`)) {
                        SaveSystem.deleteSave(slotId);
                        this.renderSaveSlots();
                    }
                }


                // ★ [추가할 코드] 새로 시작하기 (완전 초기화) 로직
                if (this.els.resetGameBtn) {
                    this.els.resetGameBtn.addEventListener('click', () => {
                        // 1차 경고
                        const confirm1 = confirm("⚠️ 경고: 모든 게임 데이터, 수동 세이브, 텍스트 데이터가 완전히 삭제됩니다.\n이 작업은 되돌릴 수 없습니다. 정말로 처음부터 다시 시작하시겠습니까?");
                        
                        if (confirm1) {
                            // 2차 타이핑 확인 (실수 방지 방어선)
                            const confirm2 = prompt("초기화를 진행하시려면 입력창에 '초기화' 라고 입력해주세요.");
                            
                            if (confirm2 === "초기화") {
                                // 로컬 스토리지에 있는 관련 데이터 완전 삭제
                                localStorage.removeItem('lifeGame_saves'); 
                                localStorage.removeItem('lifeGame_data'); // 구버전 호환용 찌꺼기 삭제
                                
                                alert("데이터가 완전히 삭제되었습니다. 새로운 여정을 시작합니다!");
                                location.reload(); // 브라우저를 새로고침하여 깨끗한 상태로 재시작
                            } else {
                                alert("입력한 단어가 일치하지 않아 초기화가 취소되었습니다.");
                            }
                        }
                    });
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
        if (this.els.gem) this.els.gem.textContent = data.player.gem; 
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
                <div class="todo-card ${this.isCompactMode && !this.expandedCards.has(action.id) ? 'compact' : ''}" id="card-${action.id}" style="cursor: ${this.isCompactMode && !this.expandedCards.has(action.id) ? 'pointer' : 'default'}">
                    <div class="card-inner">
                        <div class="card-front">
                            <button class="btn-edit-todo" data-action="${action.id}" style="position: absolute; top: 10px; right: 38px; background: #e0f2fe; color: #0369a1; border: none; border-radius: 4px; width: 24px; height: 24px; font-size: 11px; cursor: pointer; display: flex; justify-content: center; align-items: center; z-index: 10;">✏️</button>
                            <button class="btn-delete" data-action="${action.id}" style="position: absolute; top: 10px; right: 10px; border: none; background: #fee2e2; color: #ef4444; width: 24px; height: 24px; border-radius: 4px; cursor: pointer; z-index: 10;">✕</button>

                            <div style="display: flex; justify-content: space-between; align-items: flex-start; padding-right: 65px;">
                                <strong style="line-height: 1.4;">
                                    <span style="font-size: 0.75rem; color: #000000; font-weight: normal; margin-right: 6px; font-family: sans-serif; vertical-align: middle;">${action.dateStr || ''}</span>
                                    <span style="color: #16a34a; margin-right: 4px;">[ ${action.name} ]</span>${action.isMandatory ? '⭐' : ''}
                                </strong>
                                <span style="font-size: 0.8rem; color: #ea580c; font-weight: bold; white-space: nowrap; margin-top: 2px;">${repeatText}</span>
                            </div>

                            <div class="compact-hide" style="display: ${this.isCompactMode && !this.expandedCards.has(action.id) ? 'none' : 'block'}">
                                <div style="font-size: 0.8rem; color: #666; margin-top: 4px;">
                                    ⏱️${action.time}분 | ✨${action.expBase} EXP | 💰${action.goldBase} G
                                </div>
                                ${statsHTML} 
                                <button class="complete-btn" data-action="${action.id}" style="margin-top: 8px; width: 100%; padding: 10px; background: #8aaf97; color: white; border: none; border-radius: 6px; font-weight: bold; cursor: pointer;">
                                    완료하기
                                </button>
                            </div>
                        </div>

                        <div class="card-back">
                            <h3 style="margin: 0; color: #15803d; font-size: 1.1rem; text-align: center; word-break: keep-all;">
                                🎉 [ ${action.name} ] 완료! 🎉
                            </h3>
                            <p style="margin: 4px 0 0 0; color: #166534; font-weight: bold;">+${action.expBase} EXP</p>
                            <p style="margin: 0; color: #ca8a04; font-weight: bold;">+💰${action.goldBase}</p>
                            <p style="margin: 0; color: #06b6d4; font-weight: bold;">+💎1</p>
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

        // ★ [수정할 코드] 모달 내 전체 스탯 리스트 렌더링 (편집 모드 분기 적용)
        const fullStatsList = document.getElementById('full-stats-list');
        if (fullStatsList) {
            fullStatsList.innerHTML = Object.entries(data.stats).map(([key, stat]) => {
                if (this.isStatEditing) {
                    // 편집 모드: 이름 수정 인풋, 값 수정 인풋, 행 삭제 버튼 제공
                    return `<li>
                        <div style="display:flex; align-items:center; gap:4px; width:100%;">
                            <input type="text" class="stat-edit-input-name" data-key="${key}" value="${stat.name}">
                            <input type="number" step="0.1" class="stat-val-input stat-edit-input-val" data-key="${key}" value="${stat.value}">
                            <button type="button" class="btn-inline-delete-stat" data-key="${key}">✕</button>
                        </div>
                    </li>`;
                } else {
                    // 일반 모드: 기존과 동일한 텍스트 뷰
                    return `<li>
                        <span>${stat.name}</span> 
                        <span style="color: #0ea5e9;">${stat.value.toFixed(1)}</span>
                    </li>`;
                }
            }).join('');
        }

        // ★ 해결!: 폼 입력창의 스탯 검색(datalist) 목록도 실시간 동기화
        const statListDatalist = document.getElementById('stat-list');
        if (statListDatalist) {
            statListDatalist.innerHTML = Object.values(data.stats).map(stat => 
                `<option value="${stat.name}"></option>`
            ).join('');
        }
    }

    // ★ [추가할 코드] 슬롯 상태 렌더링 전용 메서드
    renderSaveSlots() {
        if (!this.els.slotsContainer) return;

        const allSaves = SaveSystem.getAll();
        let html = '';

        // 1번부터 3번까지 슬롯을 반복하며 UI 조립
        for (let i = 1; i <= 3; i++) {
            const slotId = `slot_${i}`;
            const slot = allSaves[slotId];

            if (slot) {
                // 데이터가 이미 존재하는 슬롯 UI
                const date = new Date(slot.savedAt);
                const timeStr = `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${date.getMinutes()}`;
                
                html += `
                <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; display: flex; flex-direction: column; gap: 6px;">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-weight: bold; font-size: 0.9rem; color: #1e293b;">💾 Slot ${i}: ${slot.name}</span>
                        <span style="font-size: 0.75rem; color: #64748b;">${timeStr}</span>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr 40px; gap: 6px;">
                        <button class="btn-slot-save" data-slot="${slotId}" style="padding: 6px; background: #94a3b8; color: white; border: none; border-radius: 4px; font-size: 0.8rem; font-weight:bold; cursor: pointer;">덮어쓰기</button>
                        <button class="btn-slot-load" data-slot="${slotId}" style="padding: 6px; background: #10b981; color: white; border: none; border-radius: 4px; font-size: 0.8rem; font-weight:bold; cursor: pointer;">불러오기</button>
                        <button class="btn-slot-delete" data-slot="${slotId}" style="padding: 6px; background: #fee2e2; color: #ef4444; border: none; border-radius: 4px; font-size: 0.8rem; font-weight:bold; cursor: pointer;">✕</button>
                    </div>
                </div>`;
            } else {
                // 비어 있는 슬롯 UI
                html += `
                <div style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 10px; display: flex; justify-content: space-between; align-items: center;">
                    <span style="color: #94a3b8; font-size: 0.85rem;">Slot ${i}: 비어 있음</span>
                    <button class="btn-slot-save" data-slot="${slotId}" style="padding: 6px 12px; background: #0284c7; color: white; border: none; border-radius: 4px; font-size: 0.8rem; font-weight:bold; cursor: pointer;">현재 상태 저장</button>
                </div>`;
            }
        }

        this.els.slotsContainer.innerHTML = html;
    }
}