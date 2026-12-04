import kaplay from 'kaplay';
import type { Biome, DungeonSeed, EnemyBlueprint } from '../shared/contracts';
import { readGameState } from './bridge';
import { MusicSynth } from '../engine/MusicSynth';
import {
  type BossPattern,
  type BossPhase,
  type Point,
  acidPoolPositions,
  bossAttackInterval,
  bossPatternFor,
  bossPhaseForHp,
  bossProfile,
  bossTelegraphDuration,
  chargeLane,
  pointInChargeLane,
} from './combat/boss';
import { doorLinksFor, entrySideFor } from './generation/doors';
import { doorSpawn, generateRoomLayout } from './generation/rooms';
import { createStressMobs, stressSpawnPoints } from './generation/stress';

const TILE = 32;
const PLAYER_SPEED = 150;
const MOB_SPEED = 34;
const ATTACK_RANGE = 46;
const ATTACK_DAMAGE = 24;
const DASH_DISTANCE = 96;
const DASH_COOLDOWN = 0.8;
const FLOOR_COLORS: Record<Biome, string> = {
  source: '#15151B',
  tests: '#1A1515',
  docs: '#151A1A',
  ci: '#1A1A15',
  api: '#15151A',
  assets: '#1A151A',
  archive: '#161616',
  unknown: '#15151B',
  boss: '#1A1010',
  swamp: '#142015',
  caves: '#201414',
  wasteland: '#201E14',
  archives: '#141A20',
};

type Kaplay = ReturnType<typeof kaplay>;
type KaplayObject = ReturnType<Kaplay['add']>;
type Vec2Like = { x: number; y: number };

function positionOf(object: KaplayObject): Vec2Like {
  return (object as unknown as { pos: Vec2Like }).pos;
}

function moveObjectByVec(object: KaplayObject, velocity: Vec2Like): void {
  (object as unknown as { move: (value: Vec2Like) => void }).move(velocity);
}

function setObjectWidth(object: KaplayObject, width: number): void {
  (object as unknown as { width: number }).width = width;
}

function setObjectOpacity(object: KaplayObject, opacity: number): void {
  (object as unknown as { opacity: number }).opacity = opacity;
}

function setObjectText(object: KaplayObject, text: string): void {
  (object as unknown as { text: string }).text = text;
}

interface MobState {
  object: KaplayObject;
  blueprint: EnemyBlueprint;
  hp: number;
  attackCooldown: number;
}

interface BossTelegraph {
  pattern: BossPattern;
  elapsed: number;
  duration: number;
  visuals: KaplayObject[];
  from?: Point;
  to?: Point;
  positions?: Point[];
}

interface HazardState {
  object: KaplayObject;
  x: number;
  y: number;
  radius: number;
  life: number;
  damageCooldown: number;
}

interface EngineState {
  game: Kaplay | null;
  canvas: HTMLCanvasElement | null;
  seed: DungeonSeed | null;
  stressMobs: number;
}

const globalScope = globalThis as unknown as { __mergeAndMonstersEngine?: EngineState };
const engineState: EngineState = globalScope.__mergeAndMonstersEngine ?? {
  game: null,
  canvas: null,
  seed: null,
  stressMobs: 0,
};
globalScope.__mergeAndMonstersEngine = engineState;

function floatingText(k: Kaplay, x: number, y: number, text: string, color: string): void {
  const label = k.add([k.text(text, { size: 12 }), k.pos(x, y), k.color(color)]);
  k.wait(0.55, () => k.destroy(label));
}

function addWalls(k: Kaplay, tiles: string[]): void {
  tiles.forEach((row, y) => {
    let runStart = -1;
    for (let x = 0; x <= row.length; x += 1) {
      const isWall = row[x] === '#';
      if (isWall && runStart === -1) runStart = x;
      if (!isWall && runStart !== -1) {
        const length = x - runStart;
        k.add([
          k.rect(length * TILE, TILE),
          k.pos(runStart * TILE, y * TILE),
          k.color('#2A2A33'),
          k.area(),
          k.body({ isStatic: true }),
        ]);
        runStart = -1;
      }
    }
  });
}

function addFloor(k: Kaplay, biome: Biome, tiles: string[]): void {
  const width = tiles[0]?.length ?? 0;
  const height = tiles.length;
  k.add([k.rect(width * TILE, height * TILE), k.pos(0, 0), k.color(FLOOR_COLORS[biome])]);
}

function buildRoom(
  k: Kaplay,
  seed: DungeonSeed,
  roomIndex: number,
  fromRoomId: string | null = null,
  stressMobs = 0
): void {
  const room = seed.rooms[roomIndex] ?? seed.rooms[0];
  if (!room) return;
  readGameState().enterRoom(room.id);
  MusicSynth.setBoss(room.isBossRoom);
  MusicSynth.start();

  const doorLinks = doorLinksFor(seed, roomIndex);
  const layout = generateRoomLayout(seed.seed, room, undefined, undefined, doorLinks);
  const entrySide = entrySideFor(seed, roomIndex, fromRoomId);
  const spawn = entrySide ? doorSpawn(layout, entrySide) : layout.playerSpawn;
  const playerSpawn = {
    x: spawn.x * TILE + TILE / 2,
    y: spawn.y * TILE + TILE / 2,
  };

  addFloor(k, room.biome, layout.tiles);
  addWalls(k, layout.tiles);

  for (const door of layout.doors) {
    k.add([
      k.rect(TILE, TILE),
      k.pos(door.x * TILE, door.y * TILE),
      k.color('#D4AF37'),
      k.opacity(0.65),
    ]);
  }

  const player = k.add([
    k.rect(14, 18),
    k.pos(playerSpawn.x, playerSpawn.y),
    k.color('#4A90D9'),
    k.opacity(1),
    k.area(),
    k.body(),
  ]);

  const mobs: MobState[] = [];
  const allyObjects: KaplayObject[] = [];
  const spawnMob = (blueprint: EnemyBlueprint, x: number, y: number) => {
    const object = k.add([
      k.rect(blueprint.size, blueprint.size),
      k.pos(x, y),
      k.color(blueprint.kind === 'commit' ? '#6E6E78' : '#8B5A2B'),
      k.area(),
      k.body(),
    ]);
    mobs.push({ object, blueprint, hp: blueprint.hp, attackCooldown: 0 });
  };

  room.mobs.forEach((blueprint, index) => {
    const spawn = layout.mobSpawns[index];
    if (spawn) spawnMob(blueprint, spawn.x * TILE + TILE / 2, spawn.y * TILE + TILE / 2);
  });

  if (stressMobs > 0) {
    const points = stressSpawnPoints(stressMobs, layout.width, layout.height);
    createStressMobs(stressMobs).forEach((blueprint, index) => {
      const point = points[index];
      if (point) spawnMob(blueprint, point.x * TILE + TILE / 2, point.y * TILE + TILE / 2);
    });
  }

  if (room.elite) {
    const spawn = layout.mobSpawns[0] ?? { x: layout.width - 3, y: 2 };
    spawnMob(room.elite, spawn.x * TILE + TILE / 2, spawn.y * TILE + TILE / 2);
  }

  const loot = room.loot ?? null;
  const lootPoint = { x: layout.width * TILE - 3 * TILE, y: (layout.height * TILE) / 2 };
  let lootObject: KaplayObject | null = null;
  let lootTaken = false;
  if (loot) {
    lootObject = k.add([
      k.rect(24, 24),
      k.pos(lootPoint.x, lootPoint.y),
      k.color('#D4AF37'),
      k.area(),
    ]);
  }

  const trapObjects: KaplayObject[] = [];
  for (let index = 0; index < (room.traps ?? 0); index += 1) {
    const x = layout.width * TILE * 0.62 + (index % 3) * TILE * 1.5;
    const y = layout.height * TILE * 0.25 + Math.floor(index / 3) * TILE * 1.5;
    trapObjects.push(k.add([k.rect(20, 20), k.pos(x, y), k.color('#8E44AD'), k.area()]));
  }

  let bossObject: KaplayObject | null = null;
  let bossHp = 0;
  let bossBar: KaplayObject | null = null;
  let bossLabel: KaplayObject | null = null;
  let bossPhase: BossPhase = 1;
  let bossAttackTimer = 2.5;
  let bossPatternIndex = 0;
  let bossTelegraph: BossTelegraph | null = null;
  let bossInvulnerable = 0;
  const hazards: HazardState[] = [];
  const activeMonster = room.isBossRoom ? readGameState().activeMonster : null;
  const bossMonsterId = activeMonster?.id ?? null;
  const boss = room.isBossRoom
    ? activeMonster
      ? { name: activeMonster.name, hp: activeMonster.hp, maxHp: activeMonster.maxHp }
      : seed.boss
    : null;
  if (boss && (seed.allies ?? 0) > 0) {
    for (let index = 0; index < Math.min(3, seed.allies ?? 0); index += 1) {
      allyObjects.push(
        k.add([
          k.rect(12, 12),
          k.pos(playerSpawn.x + index * 18, playerSpawn.y + 26),
          k.color('#D4AF37'),
          k.area(),
        ])
      );
    }
  }

  const profile = bossProfile(activeMonster?.archetype ?? 'mysteryCrawler');
  const bossPoint = {
    x: layout.width * TILE - 5 * TILE,
    y: layout.height * TILE - 5 * TILE,
  };

  if (boss) {
    bossHp = boss.hp;
    bossObject = k.add([
      k.rect(48, 48),
      k.pos(bossPoint.x, bossPoint.y),
      k.color('#C0392B'),
      k.area(),
      k.body({ isStatic: true }),
    ]);
    bossLabel = k.add([
      k.text(`${boss.name}  ${boss.hp}/${boss.maxHp}  phase 1`, { size: 12 }),
      k.pos(10, 48),
      k.color('#C0392B'),
      k.fixed(),
    ]);
    k.add([k.rect(220, 10), k.pos(10, 66), k.color('#2A2A33'), k.fixed()]);
    bossBar = k.add([k.rect(220, 10), k.pos(10, 66), k.color('#C0392B'), k.fixed()]);
  }

  k.add([
    k.text(
      `${room.sourcePath === '.' ? 'repository root' : room.sourcePath}  (${room.biome})  room ${roomIndex + 1}/${seed.rooms.length}`,
      {
        size: 12,
      }
    ),
    k.pos(10, 10),
    k.color('#D4AF37'),
    k.fixed(),
  ]);
  k.add([
    k.text('WASD/Arrows move | Space attack | Shift dash | walk into doors', { size: 10 }),
    k.pos(10, 28),
    k.color('#8A8A8A'),
    k.fixed(),
  ]);

  const fpsLabel =
    stressMobs > 0
      ? k.add([k.text('FPS --', { size: 10 }), k.pos(10, 44), k.color('#8A8A8A'), k.fixed()])
      : null;
  let fpsFrames = 0;
  let fpsElapsed = 0;

  let facing = k.vec2(1, 0);
  let dashCooldown = 0;
  let transitionCooldown = 0.25;
  let attackCooldown = 0;
  let invulnerableTimer = 0;
  let hitStop = 0;
  let trapCooldown = 0;
  let poisonTimer = 3;
  let skillCooldowns = { revert: 0, forcePush: 0, cherryPick: 0 };
  let energyTimer = 0;
  let history: Array<{ x: number; y: number; t: number }> = [];
  let allyTimer = 0;

  const clampPoint = (point: Point): Point => ({
    x: Math.max(TILE * 1.5, Math.min(layout.width * TILE - TILE * 1.5, point.x)),
    y: Math.max(TILE * 1.5, Math.min(layout.height * TILE - TILE * 1.5, point.y)),
  });

  const updateBossLabel = () => {
    if (!boss || !bossLabel) return;
    setObjectText(bossLabel, `${boss.name}  ${bossHp}/${boss.maxHp}  phase ${bossPhase}`);
  };

  const destroyTelegraph = () => {
    if (!bossTelegraph) return;
    for (const visual of bossTelegraph.visuals) k.destroy(visual);
    bossTelegraph = null;
  };

  const spawnPools = (positions: Point[], phase: BossPhase) => {
    for (const position of positions) {
      const radius = phase === 1 ? 26 : 30;
      const object = k.add([
        k.circle(radius),
        k.pos(position.x, position.y),
        k.anchor('center'),
        k.color('#4E8C4A'),
        k.opacity(0.35),
      ]);
      hazards.push({
        object,
        x: position.x,
        y: position.y,
        radius,
        life: 3.2,
        damageCooldown: 0,
      });
    }
  };

  const startBossTelegraph = () => {
    if (!bossObject) return;
    const pattern = bossPatternFor(bossPatternIndex);
    bossPatternIndex += 1;
    const duration = bossTelegraphDuration(bossPhase) * profile.telegraphScale;
    const playerPoint = { x: positionOf(player).x, y: positionOf(player).y };

    if (pattern === 'charge') {
      const from = { x: positionOf(bossObject).x, y: positionOf(bossObject).y };
      const to = playerPoint;
      const lane = chargeLane(from, to);
      const visual = k.add([
        k.rect(lane.length, lane.width),
        k.pos(lane.x, lane.y),
        k.anchor('center'),
        k.rotate(lane.angle),
        k.color('#C0392B'),
        k.opacity(0.35),
      ]);
      bossTelegraph = { pattern, elapsed: 0, duration, visuals: [visual], from, to };
      return;
    }

    const positions = acidPoolPositions(playerPoint, bossPhase).map(clampPoint);
    const visuals = positions.map((position) =>
      k.add([
        k.circle(bossPhase === 1 ? 26 : 30),
        k.pos(position.x, position.y),
        k.anchor('center'),
        k.color('#4E8C4A'),
        k.opacity(0.3),
      ])
    );
    bossTelegraph = { pattern, elapsed: 0, duration, visuals, positions };
  };

  const resolveBossTelegraph = () => {
    if (!boss || !bossTelegraph) return;
    const telegraph = bossTelegraph;
    destroyTelegraph();

    if (telegraph.pattern === 'charge' && telegraph.from && telegraph.to) {
      const playerPoint = { x: positionOf(player).x, y: positionOf(player).y };
      if (invulnerableTimer === 0 && pointInChargeLane(playerPoint, telegraph.from, telegraph.to)) {
        const damage = Math.round((bossPhase === 1 ? 18 : 26) * profile.damageScale);
        const defeated = readGameState().damageHero(damage, boss.name);
        floatingText(k, playerPoint.x, playerPoint.y - 18, `-${damage}`, '#C0392B');
        k.shake(4);
        if (defeated) {
          floatingText(k, playerPoint.x, playerPoint.y - 32, 'DEFEATED', '#C0392B');
          k.go('dungeon', 0);
          return;
        }
      }
    } else if (telegraph.positions) {
      spawnPools(telegraph.positions, bossPhase);
    }

    bossAttackTimer = bossAttackInterval(bossPhase) * profile.intervalScale;
  };

  const updateBoss = (dt: number) => {
    if (!bossObject || !boss || bossHp <= 0) return;

    const active = readGameState().activeMonster;
    if (active && active.id !== bossMonsterId) {
      k.go('dungeon', roomIndex);
      return;
    }
    if (active && active.hp !== bossHp) {
      bossHp = active.hp;
      if (bossBar) setObjectWidth(bossBar, 220 * (bossHp / (boss?.maxHp ?? 1)));
      updateBossLabel();
    }

    bossInvulnerable = Math.max(0, bossInvulnerable - dt);

    for (let index = hazards.length - 1; index >= 0; index -= 1) {
      const hazard = hazards[index];
      if (!hazard) continue;
      hazard.life -= dt;
      hazard.damageCooldown = Math.max(0, hazard.damageCooldown - dt);
      if (hazard.life <= 0) {
        k.destroy(hazard.object);
        hazards.splice(index, 1);
        continue;
      }

      const dx = positionOf(player).x - hazard.x;
      const dy = positionOf(player).y - hazard.y;
      if (
        Math.hypot(dx, dy) <= hazard.radius &&
        hazard.damageCooldown === 0 &&
        invulnerableTimer === 0
      ) {
        const damage = Math.round((bossPhase === 1 ? 8 : 12) * profile.damageScale);
        const defeated = readGameState().damageHero(damage, `${boss.name} acid`);
        floatingText(k, positionOf(player).x, positionOf(player).y - 16, `-${damage}`, '#4E8C4A');
        k.shake(1);
        hazard.damageCooldown = 0.9;
        if (defeated) {
          floatingText(k, positionOf(player).x, positionOf(player).y - 30, 'DEFEATED', '#C0392B');
          k.go('dungeon', 0);
          return;
        }
      }
    }

    if (bossTelegraph) {
      bossTelegraph.elapsed += dt;
      const pulse = 0.25 + 0.2 * Math.sin(bossTelegraph.elapsed * 20);
      for (const visual of bossTelegraph.visuals) setObjectOpacity(visual, pulse);
      if (bossTelegraph.elapsed >= bossTelegraph.duration) resolveBossTelegraph();
      return;
    }

    bossAttackTimer -= dt;
    if (bossAttackTimer <= 0) startBossTelegraph();
  };

  k.onUpdate(() => {
    for (const event of readGameState().drainCombatEvents()) {
      const playerX = positionOf(player).x;
      const playerY = positionOf(player).y;
      const targetX = bossObject ? positionOf(bossObject).x : playerX + 24;
      const targetY = bossObject ? positionOf(bossObject).y - 20 : playerY - 14;

      switch (event.type) {
        case 'xpGain':
          floatingText(k, playerX, playerY - 34, `+${event.xp ?? 0} XP`, '#D4AF37');
          break;
        case 'heroAttack':
          floatingText(k, targetX, targetY, `-${event.damage ?? 0}`, '#D4AF37');
          break;
        case 'monsterDefeated':
          floatingText(k, playerX, playerY - 48, `+${event.gold ?? 0} G`, '#D4AF37');
          break;
        case 'levelUp':
          floatingText(k, playerX, playerY - 62, `LVL ${event.level ?? 1}`, '#D4AF37');
          break;
        case 'monsterAttack':
          floatingText(k, playerX, playerY - 16, `-${event.damage ?? 0}`, '#C0392B');
          break;
      }
    }

    if (readGameState().attacking) readGameState().setAttacking(false);

    if (loot && lootObject && !lootTaken) {
      const dx = positionOf(player).x - lootPoint.x;
      const dy = positionOf(player).y - lootPoint.y;
      if (Math.hypot(dx, dy) < 30) {
        lootTaken = true;
        readGameState().awardLoot(
          0,
          loot.kind === 'gold' ? loot.amount : 0,
          loot.kind === 'shards' ? loot.amount : 0,
          loot.name
        );
        floatingText(
          k,
          lootPoint.x,
          lootPoint.y - 20,
          loot.kind === 'gold' ? `+${loot.amount} G` : `+${loot.amount} S`,
          '#D4AF37'
        );
        k.destroy(lootObject);
        lootObject = null;
      }
    }

    if (room.biome === 'caves') {
      poisonTimer -= k.dt();
      if (poisonTimer <= 0) {
        poisonTimer = 3;
        const defeated = readGameState().damageHero(4, 'Corrupted dependency');
        floatingText(k, positionOf(player).x, positionOf(player).y - 16, '-4', '#8E44AD');
        if (defeated) {
          k.go('dungeon', 0);
          return;
        }
      }
    }

    trapCooldown = Math.max(0, trapCooldown - k.dt());
    if (trapObjects.length > 0 && invulnerableTimer === 0 && trapCooldown === 0) {
      for (const trap of trapObjects) {
        const dx = positionOf(player).x - positionOf(trap).x;
        const dy = positionOf(player).y - positionOf(trap).y;
        if (Math.hypot(dx, dy) < 22) {
          const defeated = readGameState().damageHero(6, 'Trap');
          floatingText(k, positionOf(player).x, positionOf(player).y - 16, '-6', '#8E44AD');
          trapCooldown = 1;
          if (defeated) {
            k.go('dungeon', 0);
            return;
          }
          break;
        }
      }
    }

    if (fpsLabel) {
      fpsFrames += 1;
      fpsElapsed += k.dt();
      if (fpsElapsed >= 0.5) {
        const fps = Math.round(fpsFrames / fpsElapsed);
        setObjectText(fpsLabel, `FPS ${fps}`);
        (globalThis as unknown as { __mmFps?: number }).__mmFps = fps;
        fpsFrames = 0;
        fpsElapsed = 0;
      }
    }

    history.push({ x: positionOf(player).x, y: positionOf(player).y, t: k.time() });
    history = history.filter((point) => k.time() - point.t <= 2.2);
    skillCooldowns.revert = Math.max(0, skillCooldowns.revert - k.dt());
    skillCooldowns.forcePush = Math.max(0, skillCooldowns.forcePush - k.dt());
    skillCooldowns.cherryPick = Math.max(0, skillCooldowns.cherryPick - k.dt());
    energyTimer -= k.dt();
    if (energyTimer <= 0) {
      const state = readGameState();
      state.setEnergy(state.energy + 5);
      state.setSkillCooldowns({ ...skillCooldowns });
      energyTimer = 0.5;
    }
    allyTimer -= k.dt();
    if (allyTimer <= 0 && bossObject && allyObjects.length > 0) {
      for (const _ally of allyObjects) {
        readGameState().damageActiveMonster(8);
        floatingText(k, positionOf(bossObject).x, positionOf(bossObject).y - 20, '-8', '#D4AF37');
      }
      allyTimer = 1;
    }

    hitStop = Math.max(0, hitStop - k.dt());
    dashCooldown = Math.max(0, dashCooldown - k.dt());
    transitionCooldown = Math.max(0, transitionCooldown - k.dt());
    attackCooldown = Math.max(0, attackCooldown - k.dt());
    invulnerableTimer = Math.max(0, invulnerableTimer - k.dt());
    setObjectOpacity(player, invulnerableTimer > 0 ? 0.45 : 1);

    const direction = k.vec2(
      Number(k.isKeyDown('right') || k.isKeyDown('d')) -
        Number(k.isKeyDown('left') || k.isKeyDown('a')),
      Number(k.isKeyDown('down') || k.isKeyDown('s')) -
        Number(k.isKeyDown('up') || k.isKeyDown('w'))
    );

    if (hitStop === 0) {
      if (direction.x !== 0 || direction.y !== 0) {
        facing = direction.unit();
        moveObjectByVec(
          player,
          direction.unit().scale(PLAYER_SPEED * (room.biome === 'swamp' ? 0.8 : 1))
        );
      }

      for (const mob of mobs) {
        const dx = positionOf(player).x - positionOf(mob.object).x;
        const dy = positionOf(player).y - positionOf(mob.object).y;
        const distance = Math.hypot(dx, dy);

        if (distance > 28) {
          moveObjectByVec(mob.object, k.vec2(dx / distance, dy / distance).scale(MOB_SPEED));
        }
        if (room.biome === 'wasteland') {
          mob.hp = Math.min(mob.blueprint.maxHp, mob.hp + 2 * k.dt());
        }

        mob.attackCooldown = Math.max(0, mob.attackCooldown - k.dt());
        if (distance <= 30 && mob.attackCooldown === 0 && invulnerableTimer === 0) {
          const damage = Math.max(3, Math.min(25, Math.round(mob.blueprint.maxHp / 10)));
          const defeated = readGameState().damageHero(damage, mob.blueprint.name);
          floatingText(k, positionOf(player).x, positionOf(player).y - 16, `-${damage}`, '#C0392B');
          k.shake(2);
          hitStop = 0.05;
          mob.attackCooldown = 1.2;

          if (defeated) {
            floatingText(k, positionOf(player).x, positionOf(player).y - 30, 'DEFEATED', '#C0392B');
            k.go('dungeon', 0);
            return;
          }
        }
      }

      updateBoss(k.dt());

      if (transitionCooldown === 0 && !mobs.some((mob) => mob.blueprint.kind === 'elite')) {
        for (const door of layout.doors) {
          const doorX = door.x * TILE + TILE / 2;
          const doorY = door.y * TILE + TILE / 2;
          const nearDoor =
            Math.abs(positionOf(player).x - doorX) < TILE * 0.6 &&
            Math.abs(positionOf(player).y - doorY) < TILE * 0.6;

          if (!nearDoor) continue;
          const targetIndex = seed.rooms.findIndex((candidate) => candidate.id === door.roomId);
          if (targetIndex < 0) continue;
          transitionCooldown = 0.25;
          k.go('dungeon', targetIndex, room.id);
          break;
        }
      }
    }

    const halfWidth = k.width() / 2;
    const halfHeight = k.height() / 2;
    const roomWidth = layout.width * TILE;
    const roomHeight = layout.height * TILE;
    const cameraX =
      roomWidth <= halfWidth * 2
        ? roomWidth / 2
        : Math.max(halfWidth, Math.min(roomWidth - halfWidth, positionOf(player).x));
    const cameraY =
      roomHeight <= halfHeight * 2
        ? roomHeight / 2
        : Math.max(halfHeight, Math.min(roomHeight - halfHeight, positionOf(player).y));
    k.setCamPos(cameraX, cameraY);
  });

  k.onKeyPress('space', () => {
    if (attackCooldown > 0 || hitStop > 0) return;
    attackCooldown = 0.35 / (1 + readGameState().runStats.attackSpeed * 0.08);

    const hero = readGameState().hero;
    const crit = Math.random() < 0.15;
    const damage =
      (ATTACK_DAMAGE + hero.level * 2 + readGameState().runStats.damage * 3) * (crit ? 2 : 1);
    let hit = false;

    for (let index = mobs.length - 1; index >= 0; index -= 1) {
      const mob = mobs[index];
      if (!mob) continue;
      const dx = positionOf(mob.object).x - positionOf(player).x;
      const dy = positionOf(mob.object).y - positionOf(player).y;
      const distance = Math.hypot(dx, dy);
      const inArc = dx * facing.x + dy * facing.y > 0;

      if (distance > ATTACK_RANGE || !inArc) continue;
      mob.hp -= damage;
      hit = true;
      hitStop = 0.05;
      floatingText(
        k,
        positionOf(mob.object).x,
        positionOf(mob.object).y - 14,
        `-${damage}`,
        '#D4AF37'
      );
      k.shake(crit ? 6 : 2);

      if (mob.hp <= 0) {
        const mobX = positionOf(mob.object).x;
        const mobY = positionOf(mob.object).y;
        readGameState().awardLoot(
          mob.blueprint.xp,
          mob.blueprint.gold,
          mob.blueprint.shards,
          mob.blueprint.name
        );
        readGameState().recordBestiary({
          enemyKey: mob.blueprint.id,
          name: mob.blueprint.name,
          archetype: mob.blueprint.kind,
          sourceType: 'commit',
          defeats: 1,
          ...(mob.blueprint.sourceUrl ? { sourceUrl: mob.blueprint.sourceUrl } : {}),
        });
        k.destroy(mob.object);
        mobs.splice(index, 1);
        floatingText(k, mobX, mobY - 26, 'DEFEATED', '#D4AF37');
        floatingText(
          k,
          mobX,
          mobY - 40,
          `+${mob.blueprint.xp} XP +${mob.blueprint.gold} G +${mob.blueprint.shards} S`,
          '#D4AF37'
        );
        k.shake(5);
      }
    }

    if (bossObject && bossHp > 0) {
      const dx = positionOf(bossObject).x - positionOf(player).x;
      const dy = positionOf(bossObject).y - positionOf(player).y;
      const distance = Math.hypot(dx, dy);
      const inArc = dx * facing.x + dy * facing.y > 0;

      if (distance <= ATTACK_RANGE + 20 && inArc) {
        hit = true;
        const bossX = positionOf(bossObject).x;
        const bossY = positionOf(bossObject).y;

        if (bossInvulnerable > 0) {
          floatingText(k, bossX, bossY - 30, 'IMMUNE', '#8A8A8A');
        } else {
          const result = readGameState().damageActiveMonster(damage);
          const active = readGameState().activeMonster;
          bossHp = result.defeated ? 0 : (active?.hp ?? 0);
          hitStop = 0.05;
          floatingText(k, bossX, bossY - 30, `-${damage}`, '#D4AF37');
          k.shake(crit ? 8 : 4);
          if (bossBar) setObjectWidth(bossBar, 220 * (bossHp / (boss?.maxHp ?? 1)));

          const nextPhase = bossPhaseForHp(bossHp, boss?.maxHp ?? 1);
          if (nextPhase > bossPhase) {
            bossPhase = nextPhase;
            bossInvulnerable = 0.7;
            bossAttackTimer = 1.2 * profile.intervalScale;
            floatingText(k, bossX, bossY - 50, 'PHASE 2', '#C0392B');
            k.shake(6);
          }
          updateBossLabel();

          if (result.defeated) {
            if (seed.boss) {
              readGameState().recordBestiary({
                enemyKey: `issue:${seed.boss.issueNumber}`,
                name: seed.boss.name,
                archetype: seed.boss.archetype,
                sourceType: 'issue',
                defeats: 1,
                ...(seed.boss.sourceUrl ? { sourceUrl: seed.boss.sourceUrl } : {}),
              });
            }
            destroyTelegraph();
            for (const hazard of hazards) k.destroy(hazard.object);
            hazards.length = 0;
            k.destroy(bossObject);
            bossObject = null;
            if (bossBar) setObjectWidth(bossBar, 0);
            if (bossLabel) setObjectText(bossLabel, `${boss?.name ?? 'Boss'} DEFEATED`);
            floatingText(
              k,
              positionOf(player).x,
              positionOf(player).y - 30,
              'BOSS DEFEATED',
              '#D4AF37'
            );
            k.shake(8);
            k.add([
              k.rect(28, 28),
              k.pos(bossX, bossY),
              k.color('#D4AF37'),
              k.area(),
              k.body({ isStatic: true }),
            ]);
          }
        }
      }
    }

    if (!hit) {
      floatingText(
        k,
        positionOf(player).x + facing.x * 28,
        positionOf(player).y - 14,
        'miss',
        '#8A8A8A'
      );
    }
  });

  k.onKeyPress('1', () => {
    if (skillCooldowns.revert > 0 || !readGameState().spendEnergy(20)) return;
    const target = history[0];
    if (target) {
      const pos = positionOf(player);
      pos.x = target.x;
      pos.y = target.y;
    }
    readGameState().healHero(Math.round(readGameState().hero.maxHp * 0.15));
    skillCooldowns.revert = 12;
    floatingText(k, positionOf(player).x, positionOf(player).y - 24, 'REVERT', '#D4AF37');
  });

  k.onKeyPress('2', () => {
    if (skillCooldowns.forcePush > 0 || !readGameState().spendEnergy(30)) return;
    skillCooldowns.forcePush = 10;
    for (let index = mobs.length - 1; index >= 0; index -= 1) {
      const mob = mobs[index];
      if (!mob) continue;
      const dx = positionOf(mob.object).x - positionOf(player).x;
      const dy = positionOf(mob.object).y - positionOf(player).y;
      const distance = Math.hypot(dx, dy);
      if (distance > 110 || dx * facing.x + dy * facing.y <= 0) continue;
      mob.hp -= 25;
      moveObjectByVec(mob.object, { x: dx * 2, y: dy * 2 });
      if (mob.hp <= 0) {
        readGameState().awardLoot(
          mob.blueprint.xp,
          mob.blueprint.gold,
          mob.blueprint.shards,
          mob.blueprint.name
        );
        readGameState().recordBestiary({
          enemyKey: mob.blueprint.id,
          name: mob.blueprint.name,
          archetype: mob.blueprint.kind,
          sourceType: 'commit',
          defeats: 1,
          ...(mob.blueprint.sourceUrl ? { sourceUrl: mob.blueprint.sourceUrl } : {}),
        });
        k.destroy(mob.object);
        mobs.splice(index, 1);
      }
    }
    if (bossObject && Math.hypot(positionOf(bossObject).x - positionOf(player).x, positionOf(bossObject).y - positionOf(player).y) < 140) {
      readGameState().damageActiveMonster(25);
    }
    k.shake(4);
    floatingText(k, positionOf(player).x, positionOf(player).y - 24, 'FORCE PUSH', '#D4AF37');
  });

  k.onKeyPress('3', () => {
    if (skillCooldowns.cherryPick > 0 || !readGameState().spendEnergy(15)) return;
    skillCooldowns.cherryPick = 8;
    let nearest: MobState | null = null;
    let nearestDistance = 150;
    for (const mob of mobs) {
      const distance = Math.hypot(
        positionOf(mob.object).x - positionOf(player).x,
        positionOf(mob.object).y - positionOf(player).y
      );
      if (distance < nearestDistance) {
        nearest = mob;
        nearestDistance = distance;
      }
    }
    if (nearest) {
      nearest.hp -= 35;
      if (nearest.hp <= 0) {
        readGameState().awardLoot(
          nearest.blueprint.xp,
          nearest.blueprint.gold,
          nearest.blueprint.shards,
          nearest.blueprint.name
        );
        k.destroy(nearest.object);
        mobs.splice(mobs.indexOf(nearest), 1);
      }
    } else if (bossObject) {
      readGameState().damageActiveMonster(35);
    }
    readGameState().healHero(10);
    floatingText(k, positionOf(player).x, positionOf(player).y - 24, 'CHERRY-PICK', '#D4AF37');
  });

  k.onKeyPress('shift', () => {
    if (dashCooldown > 0) return;
    dashCooldown = DASH_COOLDOWN;
    invulnerableTimer = 0.3;
    moveObjectByVec(player, facing.scale(DASH_DISTANCE));
    k.shake(1);
  });
}

/** Start the Kaplay dungeon preview. Returns false when the engine cannot start. */
export function startKaplayDungeon(
  canvas: HTMLCanvasElement,
  seed: DungeonSeed,
  initialRoom = 0,
  stressMobs = 0
): boolean {
  engineState.seed = seed;
  engineState.stressMobs = stressMobs;

  if (engineState.game) {
    if (engineState.canvas !== canvas) return false;
    engineState.game.go('dungeon', initialRoom);
    return true;
  }

  try {
    const k = kaplay({
      canvas,
      width: canvas.width || 960,
      height: canvas.height || 540,
      background: '#0D0D0F',
      crisp: true,
      global: false,
      debug: false,
      pixelDensity: 1,
    });

    engineState.game = k;
    engineState.canvas = canvas;
    k.scene('idle', () => {});
    k.scene('dungeon', (index = 0, fromRoomId: string | null = null) => {
      if (!engineState.seed) return;
      buildRoom(k, engineState.seed, index, fromRoomId, engineState.stressMobs);
    });
    k.go('dungeon', initialRoom);
    return true;
  } catch {
    engineState.game = null;
    engineState.canvas = null;
    return false;
  }
}

/**
 * Stop dungeon updates without destroying the Kaplay singleton. Kaplay does not
 * support safe re-initialization, so the engine stays alive and switches to an
 * empty scene instead of calling quit().
 */
export function stopKaplayDungeon(): void {
  MusicSynth.stop();
  engineState.game?.go('idle');
}
