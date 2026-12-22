// Gives a race its sound: your engine all the time, everybody's knocks and splashes by how near they are.
import { EngineVoice } from './engine-voice.js';

const YOURS_ONLY = { hop: 'hop', burst: 'burst', lap: 'lap', goodStart: 'charge2' };
const ANYONE = { thud: 'thud', wall: 'wall', knock: 'knock', land: 'land', spin: 'spin', baleBurst: 'straw', regrow: 'regrow', wet: 'splash', jolt: 'wall', use: 'use', crate: 'crate' };

export class RaceSounds {
  constructor(desk, shots, race) {
    this.desk = desk;
    this.shots = shots;
    this.race = race;
    this.engine = null;
    this.lit = 0;
    this.warned = 0;
  }

  hear(events) {
    const { you } = this.race;
    for (const event of events) {
      const { kind, kart } = event;
      if (kind === 'go') { this.shots.play('go'); continue; }
      if (kind === 'rain') { this.shots.play('rain'); continue; }
      const mine = kart === you || event.other === you;
      if (mine && kind === 'charge') this.shots.play(event.level === 2 ? 'charge2' : 'charge1');
      if (mine && kind === 'gap') this.shots.play('gap');
      if (mine && kind === 'finish') this.shots.play(event.place === 1 ? 'win' : 'done');
      if (mine && YOURS_ONLY[kind]) this.shots.play(YOURS_ONLY[kind]);
      if (!ANYONE[kind]) continue;
      const at = kart ?? event;
      const away = mine ? 0 : Math.hypot(at.x - you.x, at.z - you.z);
      if (away > 45 || (!mine && (kind === 'thud' || kind === 'crate'))) continue;
      this.shots.play(ANYONE[kind], (event.hard ?? 0.9) * (1 - away / 50));
    }
  }

  update(dt, quiet) {
    const { race, desk } = this;
    if (!desk.awake) return;
    this.engine ??= new EngineVoice(desk, race.you.mower.id);
    this.engine.update(race.you, quiet);
    const until = -race.clock;
    const lit = until > 2.4 ? 1 : until > 1.6 ? 2 : until > 0 ? 3 : 0;
    if (lit > this.lit && !quiet) this.shots.play('light');
    this.lit = lit;
    this.warned -= dt;
    if (race.you.warned > 0 && this.warned <= 0 && !quiet) {
      this.warned = 0.42;
      this.shots.play('warn');
    }
  }

  stop() {
    this.engine?.stop();
    this.engine = null;
  }
}
