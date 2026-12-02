import kaplay from 'kaplay';
import type { Biome, DungeonSeed, EnemyBlueprint } from '../shared/contracts';
import { notifyBossDefeated, readGameState } from './bridge';
import { doorLinksFor, entrySideFor } from './generation/doors';
import { doorSpawn, generateRoomLayout } from './generation/rooms';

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

interface MobState {
  object: KaplayObject;
  blueprint: EnemyBlueprint;
  hp: number;
  attackCooldown: number;
}

interface EngineState {
  game: Kaplay | null;
  canvas: HTMLCanvasElement | null;
  seed: DungeonSeed | null;
}

const globalScope = globalThis as unknown as { __mergeAndMonstersEngine?: EngineState };
const engineState: EngineState = globalScope.__mergeAndMonstersEngine ?? {
  game: null,
  canvas: null,
  seed: null,
};
globalScope.__mergeAndMonstersEngine = engineState;

function floatingText(k: Kaplay, x: number, y: number, text: string, color: string): void {
  const label = k.add([k.text(text, { size: 12 }), k.pos(x, y), k.color(color)]);
  k.wait(0.55, () => k.destroy(label));
}

function addWalls(k: Kaplay, tiles: string[]): void {
  tiles.forEach((row, y) => {
    row.split('').forEach((tile, x) => {
      if (tile !== '#') return;
      k.add([
        k.rect(TILE, TILE),
        k.pos(x * TILE, y * TILE),
        k.color('#2A2A33'),
        k.area(),
        k.body({ isStatic: true }),
      ]);
    });
  });
}

function addFloor(k: Kaplay, biome: Biome, tiles: string[]): void {
  const color = FLOOR_COLORS[biome];
  tiles.forEach((row, y) => {
    row.split('').forEach((tile, x) => {
      if (tile === '#') return;
      k.add([
        k.rect(TILE, TILE),
        k.pos(x * TILE, y * TILE),
        k.color((x + y) % 2 === 0 ? color : '#101015'),
      ]);
    });
  });
}

function buildRoom(
  k: Kaplay,
  seed: DungeonSeed,
  roomIndex: number,
  fromRoomId: string | null = null
): void {
  const room = seed.rooms[roomIndex] ?? seed.rooms[0];
  if (!room) return;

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
  room.mobs.forEach((blueprint, index) => {
    const spawn = layout.mobSpawns[index];
    if (!spawn) return;
    const object = k.add([
      k.rect(blueprint.size, blueprint.size),
      k.pos(spawn.x * TILE + TILE / 2, spawn.y * TILE + TILE / 2),
      k.color(blueprint.kind === 'commit' ? '#6E6E78' : '#8B5A2B'),
      k.area(),
      k.body(),
    ]);
    mobs.push({ object, blueprint, hp: blueprint.hp, attackCooldown: 0 });
  });

  let bossObject: KaplayObject | null = null;
  let bossHp = 0;
  let bossBar: KaplayObject | null = null;
  const boss = room.isBossRoom ? seed.boss : null;

  if (boss) {
    bossHp = boss.hp;
    bossObject = k.add([
      k.rect(48, 48),
      k.pos(layout.width * TILE - 5 * TILE, layout.height * TILE - 5 * TILE),
      k.color('#C0392B'),
      k.area(),
      k.body({ isStatic: true }),
    ]);
    k.add([
      k.text(`${boss.name}  ${boss.hp}/${boss.maxHp}`, { size: 12 }),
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

  let facing = k.vec2(1, 0);
  let dashCooldown = 0;
  let transitionCooldown = 0.25;
  let attackCooldown = 0;
  let invulnerableTimer = 0;
  let hitStop = 0;

  k.onUpdate(() => {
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
        moveObjectByVec(player, direction.unit().scale(PLAYER_SPEED));
      }

      for (const mob of mobs) {
        const dx = positionOf(player).x - positionOf(mob.object).x;
        const dy = positionOf(player).y - positionOf(mob.object).y;
        const distance = Math.hypot(dx, dy);

        if (distance > 28) {
          moveObjectByVec(mob.object, k.vec2(dx / distance, dy / distance).scale(MOB_SPEED));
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

      if (transitionCooldown === 0) {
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
    attackCooldown = 0.35;

    const hero = readGameState().hero;
    const crit = Math.random() < 0.15;
    const damage = (ATTACK_DAMAGE + hero.level * 2) * (crit ? 2 : 1);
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
        bossHp = Math.max(0, bossHp - damage);
        hit = true;
        hitStop = 0.05;
        floatingText(
          k,
          positionOf(bossObject).x,
          positionOf(bossObject).y - 30,
          `-${damage}`,
          '#D4AF37'
        );
        k.shake(crit ? 8 : 4);
        if (bossBar) setObjectWidth(bossBar, 220 * (bossHp / (boss?.maxHp ?? 1)));

        if (bossHp === 0) {
          k.destroy(bossObject);
          bossObject = null;
          floatingText(
            k,
            positionOf(player).x,
            positionOf(player).y - 30,
            'BOSS DEFEATED',
            '#D4AF37'
          );
          k.shake(8);
          notifyBossDefeated();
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

  k.onKeyPress('shift', () => {
    if (dashCooldown > 0) return;
    dashCooldown = DASH_COOLDOWN;
    invulnerableTimer = 0.3;
    moveObjectByVec(player, facing.scale(DASH_DISTANCE));
    k.shake(1);
  });
}

/** Start the Kaplay dungeon preview. Returns false when the engine cannot start. */
export function startKaplayDungeon(canvas: HTMLCanvasElement, seed: DungeonSeed): boolean {
  engineState.seed = seed;

  if (engineState.game) {
    if (engineState.canvas !== canvas) return false;
    engineState.game.go('dungeon', 0);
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
      buildRoom(k, engineState.seed, index, fromRoomId);
    });
    k.go('dungeon', 0);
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
  engineState.game?.go('idle');
}
