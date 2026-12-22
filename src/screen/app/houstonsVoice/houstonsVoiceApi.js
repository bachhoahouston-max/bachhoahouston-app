import { Platform } from 'react-native';
import { GetApi, Post } from '../../../Assets/Helpers/Service';

const readData = response => {
  if (response?.status !== true) {
    throw new Error(response?.message || 'Request failed');
  }
  return response.data;
};

async function getSettings() {
  const data = readData(
    await GetApi('houstonsVoice/settings', null, { platform: Platform.OS }),
  );
  if (typeof data?.isVisible !== 'boolean') {
    throw new Error('Invalid Houston\'s Voice settings');
  }
  return data;
}

// The home tile only shows when the module is on and at least one poll is published
export async function isHoustonsVoiceVisible() {
  const { isVisible, hasPolls } = await getSettings();
  return isVisible && Boolean(hasPolls);
}

export async function fetchPolls() {
  const data = readData(await GetApi('houstonsVoice/polls', null, {}));
  return Array.isArray(data) ? data : [];
}

export async function fetchPoll(id) {
  return readData(await GetApi(`houstonsVoice/polls/${id}`, null, {}));
}

export async function votePoll(id, option, feedback) {
  return readData(await Post(`houstonsVoice/polls/${id}/vote`, { option, feedback }));
}

export async function recordPollView(id) {
  const data = readData(await Post(`houstonsVoice/polls/${id}/view`, {}));
  return typeof data?.views === 'number' ? data.views : null;
}

// Picks the Vietnamese text when the app is in Vietnamese and a translation exists
export const localized = (item, field, language) => {
  const isVietnamese = language?.toLowerCase().startsWith('vi');
  const english = item?.[field];
  const vietnamese = item?.[`v_${field}`];
  return (isVietnamese ? vietnamese || english : english || vietnamese) || '';
};
