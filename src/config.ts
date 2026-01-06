import 'dotenv/config';
import { readFileSync } from 'fs';
import { resolve } from 'path';

export type Region = 'eu' | 'us';

export type TrackedCharacter = {
  region: Region;
  realmSlug: string;
  characterName: string;
};

export interface AppConfig {
  pollIntervalMs: number;
  dbPath: string;
  blizzard: {
    clientId: string;
    clientSecret: string;
  };
  discordWebhookUrl: string;
  characters: TrackedCharacter[];
}

function loadCharacters(): TrackedCharacter[] {
  const configPath =
    process.env.CHARACTERS_CONFIG_PATH || './data/characters.json';

  try {
    const fileContent = readFileSync(resolve(configPath), 'utf-8');
    const config = JSON.parse(fileContent);
    return config.characters;
  } catch (err) {
    console.error('Failed to load characters config:', err);
    return [];
  }
}

export const config: AppConfig = {
  pollIntervalMs: parseInt(process.env.POLL_INTERVAL_MS || '120000'),
  dbPath: process.env.DB_PATH || './data/tracker.sqlite',
  blizzard: {
    clientId: process.env.BLIZZARD_CLIENT_ID!,
    clientSecret: process.env.BLIZZARD_CLIENT_SECRET!
  },
  discordWebhookUrl: process.env.DISCORD_WEBHOOK_URL!,
  characters: loadCharacters()
};
