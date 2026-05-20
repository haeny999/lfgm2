import { state } from './js/core/gameState.js';
import { ActionSystem } from './js/systems/actionSystem.js';
import { BossSystem } from './js/systems/bossSystem.js';
import { UIManager } from './js/ui/UIManager.js';
import { eventBus } from './js/core/eventBus.js';

document.addEventListener('DOMContentLoaded', () => {
    //웹 브라우저에서 "HTML 문서의 구조(DOM)가 완벽하게 로드되고 파싱되었을 때, 
    //특정 로직을 실행하라"는 명령
    //document: 웹 페이지 전체 문서 객체
    //.addEventListener: 특정 사건(이벤트)이 발생했을 때 함수를 실행하도록 등록하는 함수
    //게임이 오류 없이 안정적으로 시작되게 만드는 시작점
    const actionSystem = new ActionSystem();
    const bossSystem = new BossSystem();
    const uiManager = new UIManager();

    //init = 초기화 함수 (준비하는 역할)
    //emit = 신호탄 역할. "현재 이 시스템 내부에서 어떠한 사건(이벤트)이 발생했다"라는 정보를 
    //중앙 통제소(EventBus)를 통해 시스템의 다른 곳으로 쏘아 보냄(emit)
    actionSystem.init();
    bossSystem.init();
    uiManager.init();

    eventBus.emit('STATE_UPDATED', state.get());
    console.log("lifeGame 정상 가동됨.");
});