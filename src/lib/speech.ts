import * as Speech from 'expo-speech';

let voiceId: string | undefined;
let picked = false;

/** Picks a calm, high-quality English voice if the phone has one. */
async function pickVoice() {
  if (picked) return voiceId;
  picked = true;
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const en = voices.filter((v) => v.language?.startsWith('en'));
    const pref = en.find((v) => v.quality === Speech.VoiceQuality.Enhanced && /Samantha|Ava|Allison|Serena|Karen/i.test(v.name))
      ?? en.find((v) => v.quality === Speech.VoiceQuality.Enhanced)
      ?? en.find((v) => v.language === 'en-US');
    voiceId = pref?.identifier;
  } catch {}
  return voiceId;
}

export async function speak(text: string, onDone?: () => void) {
  Speech.stop();
  const voice = await pickVoice();
  Speech.speak(text, { voice, rate: 0.88, pitch: 0.98, onDone, onStopped: onDone, onError: onDone });
}

export const stopSpeaking = () => Speech.stop();
