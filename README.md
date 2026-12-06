# 💘 Love Quiz

A sarcastic, romantic quiz you make for your partner and share with a link. They answer your questions (wrong answers get roasted), then face the final question, where the **Yes** button runs away until they have chased it enough times to prove they mean it.

- **10 default questions** that work for any couple, or write your own (up to 15, 2–4 answers each).
- **Your own pictures** for the Yes and No endings, from a built-in image, an image link (GIFs work), or a small photo upload.
- **Answers come back to you.** At the end your partner can send you a results link with their score, wrong guesses and how many times they chased Yes.
- **No backend.** The whole quiz is compressed into the share link, so nothing is stored on a server.

## Develop

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages

1. Push to `main`.
2. In the repo on GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions** (only needed once).

The workflow in `.github/workflows/deploy.yml` builds the app and publishes it to `https://<user>.github.io/<repo>/`.

## How sharing works

| Route | What it is |
| --- | --- |
| `#/` | Landing page |
| `#/create` | Quiz builder (draft is kept in this browser's local storage) |
| `#/demo` | Plays the default quiz |
| `#/q/<data>` | A shared quiz; `<data>` is the lz-string compressed quiz |
| `#/r/<data>` | Results sent back by the partner |

Uploaded photos are shrunk to about 10 KB and placed in the link, so links with an uploaded photo are long. An image link keeps the share link short.
