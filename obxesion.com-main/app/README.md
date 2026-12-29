# Øb_xesión — v5 Studio + AI edition

A static, GitHub Pages-ready upgrade built on top of the supplied `obxesion-v4` source. The original intro, black-hole/WebGL atmosphere, sound controls, glass entry interaction, animated site background, side dock, draggable Knox orb, voice system, demos carousel, and mini arcade are retained as the foundation.

## Run / deploy

1. Extract the ZIP.
2. Keep the files and folders together; `index.html` must remain at the repository root.
3. Preview with any static web server (for example, VS Code Live Server). No Node server or build step is required.
4. Push the extracted contents to the root of your GitHub Pages repository and enable Pages for the correct branch/folder.

All project paths are relative, so the site can run from a GitHub Pages project path as well as a custom domain. Google Fonts are an optional external enhancement; local system fonts are fallbacks.

## What was added

### Studio (`#studio`)
- First-run owner passcode setup and owner-managed, named editor passcodes that can be added or revoked individually.
- Owner/editor roles. Editors can create/edit content and archive/restore; owner-only actions include editor access, reset, and permanent deletion.
- Overview, Projects, Services, Demos, About, Media, Archive, and Settings sections.
- Create/edit/archive/restore/delete content; reorder items; mark projects featured.
- Local image library (2 MB per image), JSON import/export, activity log, and immediate local preview updates.
- A **Publish for GitHub** action generates `published-content.js`. Replace the existing root `published-content.js` with the downloaded file and commit/push it to publish the edited content for every visitor.
- Studio is available from the side dock and directly at `/studio/` (also `/#studio`). The AI hub is at `/ai/`, with direct character routes `/ai/knox/` and `/ai/knull/`.

### Knox + Knull (`#ai`, `#knox`, `#knull`)
- AI hub with separate Knox and Knull pages.
- Knox uses an adaptive personality default and high autonomy preference; its controls synchronize with the existing floating companion voice.
- Knull is a distinct crimson/near-black counterpart: sophisticated, composed, confident, and a rival to Knox rather than an evil character.
- Separate browser voice selection, pitch, rate, volume, personality, autonomy, enable/disable, and voice testing for each character.
- Knull can be summoned using the small red `K` control; he does not interrupt visitors automatically.
- Chat interface and a replaceable AI provider bridge are included.

### Existing site improvements
- Preserves the original intro and site visual language while adding responsive portal layouts.
- Reduced-motion handling for new animated elements.
- Safe text escaping for Studio-managed public content and URL protocol validation.
- Static hosting remains the default; `server/` is not required.

## Important: static-site and security boundaries

This build is **local-first**. Studio edits are saved in the current browser's local storage and update that browser's preview immediately. GitHub Pages cannot write to the repository or publish shared changes from a visitor's browser. Use **Publish for GitHub**, replace `published-content.js` in your repository, then push/deploy it to make the change public.

The Studio passcodes and role state are a convenience gate stored in browser storage, **not secure authentication**. Anyone who can inspect a public static site's files can inspect client-side logic and potentially bypass that gate. Do not store confidential content or rely on it to protect private operations. For real multi-user access control, connect a backend with server-side authentication and authorization.

### Connecting real AI

Knox and Knull's interface, local speech, personality settings, and interaction are included. A live language model is **not** bundled and no API key is exposed in browser code. To connect one:

1. Configure `ai-config.js` with your trusted HTTPS server-side proxy URL by setting `window.OBX_AI_ENDPOINT`.
2. The proxy should accept a JSON POST containing `{ agent, message, context, site }` and return JSON `{ "reply": "..." }`.
3. Keep provider API keys on the server. Never put them in `ai-config.js`, `portal.js`, or any public repository file.

`ai-provider.js` is the replaceable client bridge. `BackendAdapter` in `portal.js` documents the storage adapter contract; `LocalAdapter` is active until a real backend is configured.

## Main files

- `index.html` — original site shell and script/style loading.
- `style.css`, `site.css`, `ui.css`, `knox.css`, `portal.css` — original and new presentation layers.
- `intro.js`, `shader.js`, `button.js`, `audio.js` — intro, WebGL, entry, and sound.
- `app.js`, `knox.js`, `voice.js` — Knox companion, animation, and speech.
- `site.js`, `content.js`, `ui.js` — original site content, themes, navigation, and arcade.
- `portal.js` — Studio, AI hub, character pages, local data adapter, and GitHub content publishing.
- `published-content.js` — generated public content bundle (replace this with the Studio export when publishing).
- `ai-config.js`, `ai-provider.js` — optional secure AI endpoint configuration and bridge.
- `privacy-policy.template.md` — privacy policy template.

## Notes

- No existing external repository is modified by this ZIP.
- The `server/` folder is retained as the original optional placeholder; the website does not depend on it.
- Before going public, replace generic social links, project/demo placeholders, and policy text with your real content.


## v5 Reboot repair notes
This reboot specifically addresses the reported layout and loading problems without redesigning the experience:
- The hero animation itself is retained; only the hero viewport height is reduced after the intro.
- The content page layers over the hero during scrolling, producing the requested upward-slide effect.
- Project cards now use reliable two-column desktop and one-column mobile layouts, with visible gradient artwork fallbacks when no image has been assigned.
- Demo cards also have visible fallbacks when images are not yet configured.
- Main stylesheet links remain in the root `index.html`; keep the original folder structure when uploading to GitHub Pages.
