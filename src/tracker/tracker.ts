import { SQLiteCharacterStateStore } from '../storage/sqlite.js';
import { AppConfig } from '../config.js';
import { classicWow } from '@blizzard-api/classic-wow';
import { createBlizzardApiClient } from '@blizzard-api/client';
import { log, warn } from '../utils/logger.js';
import { createEvents, ProgressEvent } from '../utils/events.js';
import { notifyDiscord } from '../discord/notifier.js';
type BlizzardClient = Awaited<ReturnType<typeof createBlizzardApiClient>>;

export const checkCharacters = async (
  wowClient: BlizzardClient,
  store: SQLiteCharacterStateStore,
  cfg: AppConfig
) => {
  for (const char of cfg.characters) {
    const key = `${char.region}:${char.realmSlug}:${char.characterName}`;

    try {
      const previous = store.get(key);

      const endpoint = classicWow.characterProfileSummary(
        'profile-classic1x',
        char.realmSlug.toLowerCase(),
        char.characterName.toLowerCase()
      );

      const profile = await wowClient.sendRequest(endpoint);
      const current = {
        level: profile.level,
        is_dead: profile.is_ghost === true,
        name: profile.name,
        character_class: profile.character_class,
        realmSlug: char.realmSlug
      };

      // new character
      if (!previous) {
        log(
          `Now tracking: ${char.characterName} (${char.region}/${char.realmSlug})`
        );
        if (cfg.discordWebhookUrl)
          await notifyDiscord(
            cfg.discordWebhookUrl,
            `**Now Tracking:** ${char.characterName} (${char.region}/${char.realmSlug})`
          );
        store.set(key, current.level, current.is_dead);
        log(
          `discord notification sent for ${char.characterName} (${char.region}/${char.realmSlug})`
        );
        continue;
      }

      // create events
      const events: ProgressEvent[] = createEvents(previous, current);

      if (events.length > 0) {
        events.sort((a, b) => a.priority - b.priority);
        const mostImportant = events[0];

        log(mostImportant.message);
        if (cfg.discordWebhookUrl) {
          await notifyDiscord(cfg.discordWebhookUrl, mostImportant.message);
          log(
            `discord notification sent for ${char.characterName} (${char.region}/${char.realmSlug})`
          );
        }
      }

      store.set(key, current.level, current.is_dead);
      log(`Checked ${key} - Level: ${current.level}, Dead: ${current.is_dead}`);
    } catch (err) {
      warn(`Error at ${key}`, err);
    }
  }
};
