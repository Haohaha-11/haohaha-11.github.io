# Hao Jiang's Homepage

This repository contains the Jekyll source for [Hao Jiang's homepage](https://haohaha-11.github.io/).
The former Notes module is now the Blog, with all posts stored in `_posts/`.

## Daily blog

Create a dated post with the included template:

```bash
python3 scripts/new_post.py "A short title for today's entry"
```

Edit the generated file in `_posts/`, then commit and push to `master`. The GitHub Pages workflow builds and deploys the site after each push.

Blog posts use the URL format `/blog/YYYY/MM/DD/title/`. The site also publishes an RSS feed at `/feed.xml`.
