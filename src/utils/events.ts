export type ProgressEventType = 'death' | 'levelup' | 'new';

export interface ProgressEvent {
  type: ProgressEventType;
  priority: number;
  message: string;
}

export const createEvents = (
  previous: { level: number; is_dead: boolean },
  current: {
    level: number;
    is_dead: boolean;
    name: string;
    character_class?: { name: string };
    realmSlug: string;
  }
): ProgressEvent[] => {
  const events: ProgressEvent[] = [];

  if (previous && !previous.is_dead && current.is_dead) {
    events.push({
      type: 'death',
      priority: 1,
      message: `**HARDCORE RIP** \n**${current.name}** (Level ${current.level} ${current.character_class?.name}) died on ${current.realmSlug}!`
    });
  }

  if (previous && previous.level < current.level && !current.is_dead) {
    const levelDiff = current.level - previous.level;
    const levelMsg =
      levelDiff === 1
        ? `**Level Up!**\n**${current.name}** reached level ${current.level} on ${current.realmSlug}!`
        : `**Level Up!**\n**${current.name}** jumped from level ${previous.level} to ${current.level} on ${current.realmSlug}!`;

    events.push({ type: 'levelup', priority: 2, message: levelMsg });
  }

  return events;
};
