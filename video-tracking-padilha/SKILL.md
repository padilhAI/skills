---
name: video-tracking-padilha
description: Use when editing vertical social videos, Instagram Reels, TikTok, Shorts, or any 9:16 talking-head cut where the speaker must stay centered. Enforces smooth, subtle speaker reframing without black bars, empty edges, jitter, flicker, or aggressive motion.
license: MIT. Copyright (c) 2026 Paulo Padilha. Texto da licença em https://github.com/padilhAI/skills/blob/main/LICENSE
metadata:
  author: Paulo Padilha (padilhAI)
  source: https://github.com/padilhAI/skills
---

# Video-Tracking-Padilha

Skill autoral Padilha para tracking e reenquadramento vertical de videos falados.

Padrao Padilha: pessoa centralizada, movimento suave, sem tela preta, sem cintilacao e sem tracking artificial evidente.

## Purpose

Always use this skill when the user asks for a video edit in Instagram Reel, TikTok, Shorts, or vertical `9:16` format and there is a person speaking on camera.

The default behavior is: keep the active speaker centered in frame with a smooth and subtle crop/pan, never leaving black bars or empty canvas, and never creating distracting flicker or shaky auto-tracking.

## Hard Rules

1. **No black bars.** A vertical output must be fully filled. Use crop-and-scale from the source, blurred background only if the user explicitly asks for it or if the source cannot cover 9:16 without unacceptable framing.
2. **Keep the speaker centered.** The talking person should stay near the horizontal center of the vertical frame, especially face, eyes, and upper torso.
3. **Smooth tracking only.** Reframing must be eased and stabilized. No frame-by-frame snapping.
4. **No flicker/cintilacao.** Do not let the crop window jump due to hand movement, subtitles, face detection noise, fast gestures, or momentary occlusion.
5. **Do not crop the head.** Keep safe headroom. Prefer upper chest to head framing for talking-head Reels.
6. **Do not over-track.** If the speaker moves slightly, let them breathe inside the frame. Track only meaningful drift.
7. **Verify the output visually.** Sample start, middle, end, and any large movement. If the speaker leaves center or black edges appear, fix before presenting.

## Default Output Spec

- Aspect ratio: `9:16`
- Resolution: `1080x1920`
- FPS: preserve source when practical; otherwise `30 fps`
- Framing: face and torso centered, eyes around upper third
- Movement: slow pan with eased keyframes, not robotic tracking

## Tracking Strategy

1. Inspect the source resolution and decide whether it has enough width/height to crop cleanly to `9:16`.
2. Identify the speaker's face/torso position at important moments, not every frame.
3. Build a crop path with sparse keyframes at stable moments.
4. Smooth the crop path with interpolation and damping.
5. Clamp the crop window so it never goes outside the source image.
6. Apply crop and scale to `1080x1920`.
7. Add subtitles, graphics, and overlays after reframing unless the video-use render chain requires overlays/subtitles last. In combined workflows, follow video-use hard rules for overlay/subtitle ordering.

## Practical Framing Rules

For horizontal 16:9 source to vertical 9:16:

- Crop height usually uses full source height.
- Crop width should be `source_height * 9 / 16`.
- For `3840x2160`, vertical crop width is `1215`, then scale to `1080x1920`.
- Track by changing crop `x`; keep crop `y=0` unless there is too much headroom or the camera is poorly framed.
- Clamp `x` between `0` and `source_width - crop_width`.

For 4K horizontal talking head:

```text
crop_w = 2160 * 9 / 16 = 1215
crop_h = 2160
y = 0
x = smoothed_center_x - crop_w / 2
```

## Smoothness Guidance

- Use keyframes every `1.5-4s`, not every frame.
- Ignore micro-movements under `3-5%` of crop width.
- Ease between keyframes with cubic or cosine interpolation.
- Add temporal smoothing so the crop follows like a camera operator, not like a detector.
- Prefer small, slow correction over perfect mathematical centering.

## FFmpeg Patterns

Static center crop from 4K horizontal to Reel:

```bash
ffmpeg -i input.mp4 -vf "crop=1215:2160:(iw-1215)/2:0,scale=1080:1920" output.mp4
```

Manual smooth pan with expressions:

```bash
ffmpeg -i input.mp4 -vf "crop=1215:2160:x='clip(1320 + 120*sin(t/6),0,iw-1215)':y=0,scale=1080:1920" output.mp4
```

For real edits, prefer generated keyframe expressions or a precomputed crop track over arbitrary sine motion. The sine example only demonstrates smooth expression syntax.

## Recommended Implementation

When using Python + ffmpeg:

1. Extract timeline sample frames from the edited base cut.
2. Detect or manually estimate face center for each sample.
3. Convert face center to crop `x`.
4. Smooth with a moving average or cubic interpolation.
5. Render with `crop=w:h:x:y,scale=1080:1920`.

Minimum safe smoothing:

```python
def smooth(values, alpha=0.18):
    out = []
    current = values[0]
    for value in values:
        current = current * (1 - alpha) + value * alpha
        out.append(current)
    return out
```

## Verification Checklist

Before delivering any Reel edit:

- The output is exactly `1080x1920` or another requested `9:16` size.
- There are no black bars, transparent edges, or empty sides.
- The speaker's face stays near center across the full cut.
- Headroom is safe and the chin/forehead are not clipped.
- Tracking movement is subtle and does not shimmer.
- Text overlays do not cover the mouth or eyes.
- Subtitles remain readable and inside platform safe zones.

## Integration With `video-use`

Use `video-use` for transcription, cutting, overlays, subtitles, audio, and render pipeline correctness. Use this skill specifically for the vertical reframing/tracking requirement.

When both skills apply, this skill adds a mandatory reframing pass before final graphics/subtitles are burned in.

## Client Subtitle Presets

Caption presets for specific clients (fonts, colours, values extracted from Premiere `.prtextstyle` files) are kept in `local.md` next to this file. That file stays on this machine and is not in the public repository. When the user names a caption style, read `local.md`; if it is missing or the style is not there, ask for the style values instead of guessing.
