# Encoding videos for the web

Originals live in `media-src/video/` (git-ignored). Encoded files go to
`public/media/video/` and are what the site serves. Run every command from the
repo root with [ffmpeg](https://ffmpeg.org/) 6+ (`winget install Gyan.FFmpeg` on Windows).

Shared settings, used by every command below:

| Flag | Why |
| --- | --- |
| `-c:v libx264 -profile:v high -pix_fmt yuv420p` | H.264 plays everywhere, including old iPhones |
| `-preset slow -crf 26` | good quality per byte |
| `-maxrate … -bufsize …` | hard cap so the size target is met |
| `-r 30` | no need for 60 fps |
| `-an` | strip audio (muted autoplay; saves ~10%) |
| `-movflags +faststart` | moov atom first so playback starts before full download |
| `-t 15` | ≤15 s loops |

## Hero (two sizes)

Change `-ss 8` to start the loop at a different second of the source.

```bash
# Mobile: 720p, target ≤ 2.5 MB
ffmpeg -y -ss 8 -t 15 -i media-src/video/hero.mp4 \
  -vf "scale=-2:720" -r 30 -an \
  -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -crf 26 \
  -maxrate 1300k -bufsize 2600k -movflags +faststart \
  public/media/video/hero-720.mp4

# Desktop: 1080p, target ≤ 5 MB
ffmpeg -y -ss 8 -t 15 -i media-src/video/hero.mp4 \
  -vf "scale=-2:1080" -r 30 -an \
  -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -crf 26 \
  -maxrate 2600k -bufsize 5200k -movflags +faststart \
  public/media/video/hero-1080.mp4

# Poster (first frame of the loop) → then run `npm run media` to make AVIF/WebP
ffmpeg -y -ss 8 -i media-src/video/hero.mp4 -frames:v 1 -q:v 2 media-src/img/hero.jpg
```

## Service and gallery clips (720p, target ≤ 2 MB)

The scale filter makes the **short side** 720 px (or keeps it if the source is
smaller), so portrait and landscape clips both work.

```bash
for f in media-src/video/services/*.mp4 media-src/video/gallery/*.mp4; do
  dir=$(basename "$(dirname "$f")")        # services | gallery
  mkdir -p "public/media/video/$dir"
  ffmpeg -y -t 15 -i "$f" \
    -vf "scale='if(gt(iw,ih),-2,min(720,iw))':'if(gt(iw,ih),min(720,ih),-2)'" \
    -r 30 -an \
    -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -crf 27 \
    -maxrate 1000k -bufsize 2000k -movflags +faststart \
    "public/media/video/$dir/$(basename "$f")"
done
```

## Adding a new clip

1. Save the original as `media-src/video/<services|gallery>/<kebab-case-name>.mp4`.
2. Run the loop above (or just the one file).
3. Grab a still: `ffmpeg -ss 1 -i <clip> -frames:v 1 -q:v 2 media-src/img/<services|gallery>/<name>.jpg`
4. `npm run media` to make the responsive AVIF/WebP images.
5. Add an entry to `src/content/services.json` or `gallery.json`.

## Check sizes

```bash
ls -lh public/media/video public/media/video/*
ffprobe -v error -show_entries format=duration,size -of csv=p=0 public/media/video/hero-720.mp4
```
