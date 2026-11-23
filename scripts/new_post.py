#!/usr/bin/env python3
"""Create a dated Jekyll blog post from the daily-writing template."""

from __future__ import annotations

import argparse
import re
from datetime import date
from pathlib import Path


def slugify(value: str) -> str:
    """Convert a title or explicit slug into a filesystem-safe URL segment."""
    slug = value.strip().lower()
    slug = re.sub(r"[^\w\s-]", "", slug, flags=re.UNICODE)
    slug = re.sub(r"[\s_-]+", "-", slug)
    return slug.strip("-")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("title", help="post title")
    parser.add_argument("--date", dest="post_date", default=date.today().isoformat())
    parser.add_argument("--slug", help="URL slug, defaults to a slug made from the title")
    args = parser.parse_args()

    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", args.post_date):
        parser.error("--date must use YYYY-MM-DD")

    slug = slugify(args.slug or args.title)
    if not slug:
        parser.error("title or --slug must contain at least one usable character")

    posts_dir = Path("_posts")
    posts_dir.mkdir(parents=True, exist_ok=True)
    post_path = posts_dir / f"{args.post_date}-{slug}.md"
    if post_path.exists():
        parser.error(f"post already exists: {post_path}")

    escaped_title = args.title.replace("\\", "\\\\").replace('"', '\\"')
    content = f'''---
title: "{escaped_title}"
date: {args.post_date} 09:00:00 +0800
summary: ""
tags: []
---

Write the day's main observation here.

## What I learned

-

## Next step

-
'''
    post_path.write_text(content, encoding="utf-8")
    print(post_path)


if __name__ == "__main__":
    main()
