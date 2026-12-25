import {
  Output, Mp4OutputFormat, WebMOutputFormat, BufferTarget, CanvasSource, AudioBufferSource,
  getFirstEncodableVideoCodec, getFirstEncodableAudioCodec,
} from 'mediabunny';
import { W, H } from './scenes.js';
import { drawFrame, FPS } from './timeline.js';
import { mixdown } from './audio.js';

const VIDEO_BITRATE = 8e6, AUDIO_BITRATE = 160e3;

// Encodes in the browser, frame by frame, so nothing is uploaded and no frame is dropped.
export async function exportVideo(timeline, { sound, onProgress, signal }) {
  if (!('VideoEncoder' in window)) throw new Error('This browser cannot make videos. Use an up-to-date Chrome or Edge on a computer.');
  const size = { width: W, height: H, bitrate: VIDEO_BITRATE };
  const audioSettings = { numberOfChannels: 2, sampleRate: 48000, bitrate: AUDIO_BITRATE };
  let format = new Mp4OutputFormat({ fastStart: 'in-memory' }), ext = 'mp4';
  let video = await getFirstEncodableVideoCodec(['avc'], size);
  let audio = await getFirstEncodableAudioCodec(['aac', 'opus'], audioSettings);
  if (!video) {
    // Some Linux builds of Chromium have no H.264 encoder. YouTube accepts WebM as well.
    format = new WebMOutputFormat(); ext = 'webm';
    video = await getFirstEncodableVideoCodec(['vp9', 'vp8'], size);
    audio = await getFirstEncodableAudioCodec(['opus'], audioSettings);
  }
  if (!video || !audio) throw new Error('This browser has no usable video encoder. Use an up-to-date Chrome or Edge on a computer.');

  const canvas = new OffscreenCanvas(W, H), ctx = canvas.getContext('2d', { alpha: false });
  const output = new Output({ format, target: new BufferTarget() });
  const pictures = new CanvasSource(canvas, { codec: video, bitrate: VIDEO_BITRATE, keyFrameInterval: 2 });
  const voice = new AudioBufferSource({ codec: audio, bitrate: AUDIO_BITRATE });
  output.addVideoTrack(pictures, { frameRate: FPS });
  output.addAudioTrack(voice);
  await output.start();
  try {
    await voice.add(await mixdown(timeline, sound)); voice.close();
    const frames = Math.ceil(timeline.duration * FPS);
    for (let i = 0; i < frames; i++) {
      if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
      await globalThis.filmReady?.(timeline, i / FPS); // documentary shots load as they are needed
      drawFrame(ctx, timeline, i / FPS);
      await pictures.add(i / FPS, 1 / FPS);
      if (i % 5 === 0) { onProgress(i / frames); await new Promise((r) => setTimeout(r)); }
    }
    pictures.close();
    await output.finalize();
  } catch (e) { await output.cancel().catch(() => {}); throw e; }
  return { blob: new Blob([output.target.buffer], { type: `video/${ext}` }), ext };
}
