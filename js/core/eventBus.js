export class EventBus {
    //constructor (생성자) : 클래스(Class)의 인스턴스(객체)가 생성될 때 자동으로 호출되는 
    //특별한 초기화 메서드
    //메서드란? "특정 객체(Object)가 할 수 있는 행동"을 정의해 놓은 함수
    //클래스 내부에서 함수를 만들면 메서드라고 부름
    constructor() {
        this.listeners = {};
    }
    on(event, callback) {
        if (!this.listeners[event]) this.listeners[event] = [];
        this.listeners[event].push(callback);
    }
    emit(event, data) {
        if (!this.listeners[event]) return;
        this.listeners[event].forEach(callback => callback(data));
    }
}
export const eventBus = new EventBus();