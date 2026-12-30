@AGENTS.md

## Pictures of an app

Every picture of an app screen on this site stands in the same iPhone frame, `design/iphone-frame.png`. Never publish a bare screenshot, and do not draw or download another frame. Nicknamer is older than this rule.

1. Take a full screenshot of an iPhone with a Dynamic Island. It must not have a frame of its own.
2. Run `node scripts/frame-screenshot.mjs <screenshot.png> public/apps/<app>/iphone/<en|pl|ru>/<name>.webp`.
3. Set `framedScreenshots: true` in `content/apps/<app>.<lang>.mdx`, in every language.
4. When a published picture changes, give the file a new name: the image cache can serve the old one.
5. Open the page at the width of a phone and of a computer, and look at the pictures.
