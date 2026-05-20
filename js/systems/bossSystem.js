import { eventBus } from '../core/eventBus.js';
import { state } from '../core/gameState.js';

export class BossSystem {
    init() {
        eventBus.on('ACTION_COMPLETED', (action) => this.damageBoss(action));
    }

    damageBoss(action) {
        state.update(data => {
            const bossKey = Object.keys(data.bosses)[0];
            const boss = data.bosses[bossKey];

            if (boss && boss.currentHp > 0) {
                let damage = action.expBase * 0.5; 
                const isWeakness = boss.weakness.includes(action.id) || action.stats.some(s => boss.weakness.includes(s));
                
                if (isWeakness) damage *= 2; 

                boss.currentHp = Math.max(0, boss.currentHp - damage);
                if (boss.currentHp === 0) {
                    eventBus.emit('BOSS_DEFEATED', boss.name);
                }
            }
        });
        eventBus.emit('STATE_UPDATED', state.get());
    }
}