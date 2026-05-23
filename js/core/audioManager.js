export class AudioManager {
    constructor() {
        // 1. 사운드 파일들을 배열로 묶어 관리합니다.
        this.clickSounds = [
            new Audio('./assets/click1.m4a'),
            new Audio('./assets/click2.m4a')
        ];
        
        // 현재 재생할 사운드의 위치(인덱스)를 기억하는 변수입니다.
        this.currentIndex = 0;
    }

    playClick() {
        try {
            // 2. 현재 순서의 사운드를 가져와 복제합니다. (연타 대응용 cloneNode)
            const currentSound = this.clickSounds[this.currentIndex];
            const soundClone = currentSound.cloneNode();
            
            soundClone.volume = 0.5; // 볼륨 설정 (0.0 ~ 1.0)
            soundClone.play().catch(e => console.log("사운드 재생 실패:", e));

            // 3. ★ 핵심 로직: 다음 클릭 때 다른 소리가 나도록 인덱스를 변경합니다.
            // 0 -> 1 -> 0 -> 1 형태로 계속 번갈아 전환됩니다.
            this.currentIndex = (this.currentIndex + 1) % this.clickSounds.length;
            
        } catch (error) {
            console.error("오디오 시스템 에러:", error);
        }
    }
}

// 싱글톤 패턴으로 인스턴스를 단 하나만 생성하여 내보냅니다.
export const audioManager = new AudioManager();