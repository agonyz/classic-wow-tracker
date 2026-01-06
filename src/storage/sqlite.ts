import Database from 'better-sqlite3';
import { mkdirSync } from 'fs';
import { dirname } from 'path';

export interface CharacterState {
  key: string;
  level: number;
  is_dead: boolean;
  updated_at: number;
}

export class SQLiteCharacterStateStore {
  private db: Database.Database;

  constructor(dbPath: string) {
    const dir = dirname(dbPath);
    mkdirSync(dir, { recursive: true });

    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');

    this.init();
  }

  private init() {
    this.db
      .prepare(
        `
      CREATE TABLE IF NOT EXISTS character_state (
        key TEXT PRIMARY KEY,
        level INTEGER NOT NULL,
        is_dead INTEGER NOT NULL,
        updated_at INTEGER NOT NULL
      )
    `
      )
      .run();
  }

  get(key: string): CharacterState | null {
    const row = this.db
      .prepare('SELECT * FROM character_state WHERE key = ?')
      .get(key) as
      | { key: string; level: number; is_dead: number; updated_at: number }
      | undefined;

    if (!row) return null;

    return {
      key: row.key,
      level: row.level,
      is_dead: row.is_dead === 1,
      updated_at: row.updated_at
    };
  }

  set(key: string, level: number, isDead: boolean) {
    this.db
      .prepare(
        `
        INSERT INTO character_state (key, level, is_dead, updated_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET
          level = excluded.level,
          is_dead = excluded.is_dead,
          updated_at = excluded.updated_at
      `
      )
      .run(key, level, isDead ? 1 : 0, Date.now());
  }

  close() {
    this.db.close();
  }
}
