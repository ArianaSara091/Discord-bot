import { flux, patcher } from '@unbound-app/api';

const BADGE = {
  id: 'bug_hunter_level_2',
  description: 'Discord Bug Hunter (cosmetic)',
  icon: '848f79194d4be5ff5f81505cbd0ce1e6',
  link: 'https://support.discord.com/hc/en-us/articles/360046057772-Discord-Bugs',
};

export function start() {
  const profileStore = flux.getStore('UserProfile');
  const userStore = flux.getStore('User');

  if (typeof profileStore.getUserProfile !== 'function') {
    logger.warn('Bug Hunter Badge: UserProfileStore.getUserProfile was not found.');
    return;
  }

  patcher.after(profileStore, 'getUserProfile', ({ args, result }) => {
    const currentUserId = userStore.getCurrentUser()?.id;
    if (!result || !currentUserId || args[0] !== currentUserId) return;
    if (!Array.isArray(result.badges)) return;

    if (result.badges.some((badge: { id?: string }) => badge.id === BADGE.id)) return;

    const badges = [...result.badges];
    badges.splice(Math.min(2, badges.length), 0, { ...BADGE });
    return { ...result, badges };
  });
}

export function stop() {
  patcher.unpatchAll();
}
