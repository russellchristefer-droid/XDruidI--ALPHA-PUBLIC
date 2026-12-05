/**
 * AUDIO-REG-001 (audio-lead, 2026-12-05): inventory registry of every audio file served from
 * public/game/audio on origin/main a52ccc3. Pure data, not wired into playback.
 *
 * IDs are derived mechanically from the path under public/game/audio without the extension
 * ("audio:" + relative path), so ogg/mp3 twins share one ID. Licence and provenance are UNKNOWN
 * for every row because docs/DRUIDI_AUDIO_MANIFEST.md (sha256 9b56b7d7...) lists none of these
 * files; do not fill them in without a cited source. Nothing from mods/ is listed (owner hold
 * GAP-AUDIO-CHANT-01).
 */
export type AudioAsset = {
  readonly id: string;
  readonly group: string;
  readonly files: readonly string[];
  readonly licence: "UNKNOWN" | string;
  readonly provenance: "UNKNOWN" | string;
};

export const AUDIO_ASSETS: readonly AudioAsset[] = [
  { id: "audio:bell", group: "root", files: ["/game/audio/bell.mp3"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/call", group: "birds", files: ["/game/audio/birds/call.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/chirp", group: "birds", files: ["/game/audio/birds/chirp.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/forest", group: "birds", files: ["/game/audio/birds/forest.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/h0", group: "birds", files: ["/game/audio/birds/h0.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/h1", group: "birds", files: ["/game/audio/birds/h1.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/hL", group: "birds", files: ["/game/audio/birds/hL.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/l0", group: "birds", files: ["/game/audio/birds/l0.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/l1", group: "birds", files: ["/game/audio/birds/l1.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/lL", group: "birds", files: ["/game/audio/birds/lL.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/m0", group: "birds", files: ["/game/audio/birds/m0.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/m1", group: "birds", files: ["/game/audio/birds/m1.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/melody", group: "birds", files: ["/game/audio/birds/melody.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/mL", group: "birds", files: ["/game/audio/birds/mL.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/peacock", group: "birds", files: ["/game/audio/birds/peacock.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/tropic", group: "birds", files: ["/game/audio/birds/tropic.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/vh0", group: "birds", files: ["/game/audio/birds/vh0.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/vh1", group: "birds", files: ["/game/audio/birds/vh1.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/vhL", group: "birds", files: ["/game/audio/birds/vhL.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/vl0", group: "birds", files: ["/game/audio/birds/vl0.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/vl1", group: "birds", files: ["/game/audio/birds/vl1.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/vlL", group: "birds", files: ["/game/audio/birds/vlL.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:birds/whistle", group: "birds", files: ["/game/audio/birds/whistle.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/groan-01", group: "cat", files: ["/game/audio/cat/groan-01.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/groan-02", group: "cat", files: ["/game/audio/cat/groan-02.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/groan-03", group: "cat", files: ["/game/audio/cat/groan-03.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/lick-01", group: "cat", files: ["/game/audio/cat/lick-01.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/lick-02", group: "cat", files: ["/game/audio/cat/lick-02.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/lick-03", group: "cat", files: ["/game/audio/cat/lick-03.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/long-01", group: "cat", files: ["/game/audio/cat/long-01.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/long-02", group: "cat", files: ["/game/audio/cat/long-02.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/long-03", group: "cat", files: ["/game/audio/cat/long-03.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/long-04", group: "cat", files: ["/game/audio/cat/long-04.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/short-01", group: "cat", files: ["/game/audio/cat/short-01.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/short-02", group: "cat", files: ["/game/audio/cat/short-02.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/short-03", group: "cat", files: ["/game/audio/cat/short-03.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/short-04", group: "cat", files: ["/game/audio/cat/short-04.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/short-05", group: "cat", files: ["/game/audio/cat/short-05.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/short-06", group: "cat", files: ["/game/audio/cat/short-06.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/trill-01", group: "cat", files: ["/game/audio/cat/trill-01.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/trill-02", group: "cat", files: ["/game/audio/cat/trill-02.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/trill-03", group: "cat", files: ["/game/audio/cat/trill-03.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cat/trill-04", group: "cat", files: ["/game/audio/cat/trill-04.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cluck", group: "root", files: ["/game/audio/cluck.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cow/dry", group: "cow", files: ["/game/audio/cow/dry.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cow/long", group: "cow", files: ["/game/audio/cow/long.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cow/sick", group: "cow", files: ["/game/audio/cow/sick.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:cow/single", group: "cow", files: ["/game/audio/cow/single.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:goat/baby", group: "goat", files: ["/game/audio/goat/baby.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:goat/bleat", group: "goat", files: ["/game/audio/goat/bleat.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:goat/single", group: "goat", files: ["/game/audio/goat/single.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:goat/stutter", group: "goat", files: ["/game/audio/goat/stutter.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:rain/heavy-1", group: "rain", files: ["/game/audio/rain/heavy-1.mp3","/game/audio/rain/heavy-1.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:rain/heavy-2", group: "rain", files: ["/game/audio/rain/heavy-2.mp3","/game/audio/rain/heavy-2.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:rain/heavy-3", group: "rain", files: ["/game/audio/rain/heavy-3.mp3","/game/audio/rain/heavy-3.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:rain/heavy-4", group: "rain", files: ["/game/audio/rain/heavy-4.mp3","/game/audio/rain/heavy-4.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:rain/heavy-5", group: "rain", files: ["/game/audio/rain/heavy-5.mp3","/game/audio/rain/heavy-5.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:rain/light-2", group: "rain", files: ["/game/audio/rain/light-2.mp3","/game/audio/rain/light-2.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:rain/light-3", group: "rain", files: ["/game/audio/rain/light-3.mp3","/game/audio/rain/light-3.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:rain/light-4", group: "rain", files: ["/game/audio/rain/light-4.mp3","/game/audio/rain/light-4.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:rooster", group: "root", files: ["/game/audio/rooster.mp3","/game/audio/rooster.wav"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:theme", group: "root", files: ["/game/audio/theme.mp3"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:thunder/thunder-1", group: "thunder", files: ["/game/audio/thunder/thunder-1.mp3","/game/audio/thunder/thunder-1.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:thunder/thunder-2", group: "thunder", files: ["/game/audio/thunder/thunder-2.mp3","/game/audio/thunder/thunder-2.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:thunder/thunder-3", group: "thunder", files: ["/game/audio/thunder/thunder-3.mp3","/game/audio/thunder/thunder-3.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:thunder/thunder-4", group: "thunder", files: ["/game/audio/thunder/thunder-4.mp3","/game/audio/thunder/thunder-4.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:thunder/thunder-5", group: "thunder", files: ["/game/audio/thunder/thunder-5.mp3","/game/audio/thunder/thunder-5.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:wind/heavy-2", group: "wind", files: ["/game/audio/wind/heavy-2.mp3","/game/audio/wind/heavy-2.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:wind/heavy-3", group: "wind", files: ["/game/audio/wind/heavy-3.mp3","/game/audio/wind/heavy-3.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:wind/heavy-4", group: "wind", files: ["/game/audio/wind/heavy-4.mp3","/game/audio/wind/heavy-4.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:wind/heavy-5", group: "wind", files: ["/game/audio/wind/heavy-5.mp3","/game/audio/wind/heavy-5.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:wind/heavy-6", group: "wind", files: ["/game/audio/wind/heavy-6.mp3","/game/audio/wind/heavy-6.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:wind/heavy-7", group: "wind", files: ["/game/audio/wind/heavy-7.mp3","/game/audio/wind/heavy-7.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:wind/heavy-8", group: "wind", files: ["/game/audio/wind/heavy-8.mp3","/game/audio/wind/heavy-8.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:wind/light-5", group: "wind", files: ["/game/audio/wind/light-5.mp3","/game/audio/wind/light-5.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:wind/light-6", group: "wind", files: ["/game/audio/wind/light-6.mp3","/game/audio/wind/light-6.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:wind/light-7", group: "wind", files: ["/game/audio/wind/light-7.mp3","/game/audio/wind/light-7.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
  { id: "audio:wind/light-8", group: "wind", files: ["/game/audio/wind/light-8.mp3","/game/audio/wind/light-8.ogg"], licence: "UNKNOWN", provenance: "UNKNOWN" },
];

export function audioAsset(id: string): AudioAsset | undefined {
  return AUDIO_ASSETS.find((a) => a.id === id);
}

/** Rows that still need a cited licence before any reuse decision. */
export function unlicensedAssets(): readonly AudioAsset[] {
  return AUDIO_ASSETS.filter((a) => a.licence === "UNKNOWN" || a.provenance === "UNKNOWN");
}
