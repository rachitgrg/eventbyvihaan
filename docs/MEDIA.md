# Media: where it lives and how to keep the repo small

## Layout

| Folder | In git? | What |
| --- | --- | --- |
| `media-src/` | **No** (git-ignored) | Full-size originals: `video/hero.mp4`, `video/services/*.mp4`, `video/gallery/*.mp4`, `img/**` |
| `public/media/video/` | Yes | Web encodes (~19 MB total), see `scripts/encode-videos.md` |
| `public/media/img/` | Yes | AVIF + WebP at 400/800/1200 w (~1.6 MB), made by `npm run media` |
| `src/content/media.json` | Yes | Image sizes manifest written by `npm run media` |

Back up `media-src/` somewhere safe (Google Drive, an external disk) — it is not in git.

## Keeping the repo small going forward

Today's optimized media is ~21 MB, which is fine in plain git. If the gallery
grows past ~100 MB, pick one of:

1. **External media host (recommended at scale).** Put videos on Cloudflare R2,
   Bunny.net or Supabase Storage (the `media` bucket from Phase 5) and reference
   the full URLs in `src/content/*.json`. Add the host to the CSP `media-src`
   and `img-src` in `vercel.json`. Zero repo growth and a CDN for free.
2. **Git LFS.** `git lfs install`, then switch the `*.mp4` line in
   `.gitattributes` to the LFS filter, `git add --renormalize .`, commit.
   On Vercel: Project → Settings → Git → enable *Git LFS*. GitHub's free LFS
   quota is 1 GB storage / 1 GB bandwidth per month, and every Vercel build
   downloads the files, so this fills up quickly.

## Purging the 101.9 MB file from history (do this yourself)

The first commit (`a972df3`) contains the original `jaimala-1.mp4` at 101.9 MB.
GitHub rejects any push containing a file over 100 MB, even if a later commit
replaced it. Other big originals in history (~240 MB total) make every clone slow.

> ⚠️ This **rewrites history**: every commit hash changes. Do it before anyone
> else clones the repo, or have everyone re-clone afterwards. Keep a backup.

```bash
# 0. Install git-filter-repo (needs Python 3)
pip install git-filter-repo

# 1. Work on a fresh mirror-style clone, keep the original as a backup
cd ..
git clone --no-local Event-by-Vihaan Event-by-Vihaan-clean
cd Event-by-Vihaan-clean

# 2. Remove the old media folders from every commit (the optimized files now
#    live under public/media/, which is untouched)
git filter-repo \
  --path "public/videos/" \
  --path "public/photos/" \
  --invert-paths

#    Or, to remove only the one oversized file:
#    git filter-repo --strip-blobs-bigger-than 100M

# 3. Check the result
git count-objects -vH          # size-pack should be ~25 MB, not ~430 MB
git log --oneline --all

# 4. Point at GitHub and push (filter-repo removes the origin remote on purpose)
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin --all
git push origin --tags
```

Then delete the old local copy and work from `Event-by-Vihaan-clean` (copy your
`media-src/` folder and any `.env.local` across first — they are not in git).
