#!/usr/bin/env python3
"""
Created by 11Hopem
Copyright (c) 2026 11Hopem. All rights reserved.
Licensed under 11Hopem Proprietary License.

Media optimization utility for NMG Sondaj.
Compresses product/homepage photos into WebP (+ -t.webp 320 px list thumbnails and -m.webp 960 px detail images) and transcodes
videos into streaming-ready H.264 MP4 (+faststart) with lightweight WebP poster frames.

Usage:
  python3 scripts/optimize_media.py <input_file_or_dir> [--out-dir <dir>] [--max-width 1280] [--crf 26]
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageOps

PHOTO_EXTS = {'.jpg', '.jpeg', '.png', '.webp', '.heic', '.tif', '.tiff', '.bmp'}
VIDEO_EXTS = {'.mp4', '.mov', '.m4v', '.webm', '.avi', '.mkv'}


def fmt_size(num_bytes: int) -> str:
    if num_bytes < 1024:
        return f'{num_bytes} B'
    if num_bytes < 1024 * 1024:
        return f'{num_bytes / 1024:.1f} KB'
    return f'{num_bytes / (1024 * 1024):.2f} MB'


def probe_video(path: Path) -> dict:
    cmd = [
        'ffprobe', '-v', 'quiet', '-print_format', 'json',
        '-show_format', '-show_streams', str(path)
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if res.returncode != 0:
        return {}
    try:
        return json.loads(res.stdout)
    except json.JSONDecodeError:
        return {}


PHOTO_DERIVATIVES = (('-t', 320, 78), ('-m', 960, 80))


def write_photo_derivatives(img: Image.Image, out_dir: Path, stem: str) -> dict:
    outs = {}
    for suffix, side, quality in PHOTO_DERIVATIVES:
        out = out_dir / f'{stem}{suffix}.webp'
        variant = img.copy()
        variant.thumbnail((side, side), Image.Resampling.LANCZOS)
        variant.save(out, format='WEBP', quality=quality, method=6)
        outs[suffix] = out
    return outs


def optimize_photo(src: Path, out_dir: Path, max_side: int = 1400) -> dict:
    out_dir.mkdir(parents=True, exist_ok=True)
    stem = src.stem
    main_out = out_dir / f'{stem}.webp'

    orig_bytes = src.stat().st_size
    with Image.open(src) as img:
        img = ImageOps.exif_transpose(img)
        if img.mode not in ('RGB', 'RGBA'):
            img = img.convert('RGBA' if 'A' in img.getbands() else 'RGB')

        main_img = img.copy()
        main_img.thumbnail((max_side, max_side), Image.Resampling.LANCZOS)
        main_img.save(main_out, format='WEBP', quality=82, method=6)

        derived = write_photo_derivatives(img, out_dir, stem)

    return {
        'type': 'photo',
        'source': str(src),
        'output': str(main_out),
        'thumb': str(derived['-t']),
        'mid': str(derived['-m']),
        'orig_bytes': orig_bytes,
        'out_bytes': main_out.stat().st_size,
        'thumb_bytes': derived['-t'].stat().st_size,
        'mid_bytes': derived['-m'].stat().st_size,
    }


def optimize_video(src: Path, out_dir: Path, max_width: int = 1280, crf: int = 26, poster_sec: float = 0.5) -> dict:
    if not shutil.which('ffmpeg'):
        raise RuntimeError('ffmpeg is required to optimize videos.')

    out_dir.mkdir(parents=True, exist_ok=True)
    stem = src.stem
    mp4_out = out_dir / f'{stem}.mp4'
    poster_out = out_dir / f'{stem}-poster.webp'

    meta = probe_video(src)
    streams = meta.get('streams') or []
    has_audio = any(s.get('codec_type') == 'audio' for s in streams)
    duration = float((meta.get('format') or {}).get('duration') or 0)
    seek_at = min(poster_sec, max(0.0, duration * 0.25)) if duration > 0 else 0.0

    vf = f"scale='min({max_width},iw)':-2,fps=fps='min(30,source_fps)'"
    cmd = [
        'ffmpeg', '-y', '-i', str(src),
        '-vf', vf,
        '-c:v', 'libx264',
        '-profile:v', 'high',
        '-level', '4.1',
        '-pix_fmt', 'yuv420p',
        '-crf', str(crf),
        '-preset', 'slow',
        '-movflags', '+faststart',
        '-map_metadata', '-1',
    ]
    if has_audio:
        cmd += ['-c:a', 'aac', '-b:a', '96k', '-ac', '2']
    else:
        cmd += ['-an']
    cmd.append(str(mp4_out))

    res = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if res.returncode != 0:
        raise RuntimeError(f'ffmpeg failed for {src.name}: {res.stderr[-400:]}')

    poster_tmp = out_dir / f'{stem}-poster.png'
    poster_cmd = [
        'ffmpeg', '-y', '-ss', f'{seek_at:.2f}', '-i', str(mp4_out),
        '-frames:v', '1', '-q:v', '2', str(poster_tmp)
    ]
    subprocess.run(poster_cmd, capture_output=True, check=False)
    if poster_tmp.exists():
        with Image.open(poster_tmp) as pimg:
            pimg = pimg.convert('RGB')
            pimg.thumbnail((960, 960), Image.Resampling.LANCZOS)
            pimg.save(poster_out, format='WEBP', quality=80, method=6)
        poster_tmp.unlink(missing_ok=True)

    orig_bytes = src.stat().st_size
    out_bytes = mp4_out.stat().st_size
    saved_pct = ((orig_bytes - out_bytes) / orig_bytes * 100.0) if orig_bytes else 0.0

    return {
        'type': 'video',
        'source': str(src),
        'output': str(mp4_out),
        'poster': str(poster_out) if poster_out.exists() else None,
        'duration_sec': round(duration, 1),
        'orig_bytes': orig_bytes,
        'out_bytes': out_bytes,
        'saved_pct': round(saved_pct, 1),
    }


def main():
    parser = argparse.ArgumentParser(description='Optimize NMG Sondaj photos and videos for web delivery.')
    parser.add_argument('target', help='Source image/video file or directory')
    parser.add_argument('--out-dir', default=None, help='Output directory (defaults to optimized/ next to source)')
    parser.add_argument('--max-width', type=int, default=1280, help='Max video width (default: 1280)')
    parser.add_argument('--crf', type=int, default=26, help='H.264 CRF quality factor (default: 26)')
    parser.add_argument('--max-photo-side', type=int, default=1400, help='Max photo dimension (default: 1400)')
    args = parser.parse_args()

    target = Path(args.target).expanduser().resolve()
    if not target.exists():
        print(f'[ERROR] Path not found: {target}', file=sys.stderr)
        sys.exit(1)

    files = [target] if target.is_file() else sorted(p for p in target.rglob('*') if p.is_file())
    out_dir = Path(args.out_dir).expanduser().resolve() if args.out_dir else (target.parent / 'optimized' if target.is_file() else target / 'optimized')

    processed = 0
    for path in files:
        if out_dir in path.parents:
            continue
        ext = path.suffix.lower()
        if ext in PHOTO_EXTS:
            info = optimize_photo(path, out_dir, max_side=args.max_photo_side)
            print(f"[PHOTO] {path.name}: {fmt_size(info['orig_bytes'])} -> {fmt_size(info['out_bytes'])} (+thumb {fmt_size(info['thumb_bytes'])}, +mid {fmt_size(info['mid_bytes'])}) -> {info['output']}")
            processed += 1
        elif ext in VIDEO_EXTS:
            info = optimize_video(path, out_dir, max_width=args.max_width, crf=args.crf)
            print(f"[VIDEO] {path.name}: {fmt_size(info['orig_bytes'])} -> {fmt_size(info['out_bytes'])} (-{info['saved_pct']}%, {info['duration_sec']}s) -> {info['output']}")
            processed += 1

    if processed == 0:
        print('[WARN] No supported image or video files found.')


if __name__ == '__main__':
    main()
