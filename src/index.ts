import { config } from './config.js';
import { SQLiteCharacterStateStore } from './storage/sqlite.js';
import { createBlizzardApiClient } from '@blizzard-api/client';
import { checkCharacters } from './tracker/tracker.js';
import { error, log } from './utils/logger.js';

async function main() {
  const client = await createBlizzardApiClient({
    key: config.blizzard.clientId,
    secret: config.blizzard.clientSecret,
    origin: 'eu'
  });

  const store = new SQLiteCharacterStateStore(config.dbPath);

  log('wow classic hc: tracker started');

  const run = async () => {
    log(`Starting new scan`);
    try {
      await checkCharacters(client, store, config);
      log(`Scan completed`);
    } catch (e) {
      error(`Scan failed:`, e);
    }
  };

  await run();
  setInterval(run, config.pollIntervalMs);
}

main();
