# <img src="original/sutajio.svg" width="36" alt=""> sutajio

**An offline music studio for your browser.** Record a take, arrange audio and MIDI, build an effects chain and export a finished mix. The instruments, effects and audio engine run locally, with a Catppuccin Mocha interface and Inter typography.

**[Open sutajio in your browser](https://fuyuk4.github.io/sutajio/)** · [Run locally](#run-locally) · [Saving and exporting](#saving-and-exporting) · [Full user guide](docs/guide.md)

![The sutajio editor showing a four-track arrangement and the piano roll for Night Keys](docs/editor.png)

## Getting started

Open **[sutajio on GitHub Pages](https://fuyuk4.github.io/sutajio/)** in desktop Chrome. No installation, Node.js or account is required. Keep an internet connection available for the editor and sounds it loads on demand. Your recordings and edits stay in your browser.

**Moving between the hosted and local versions?** Each address has a separate project library. Click **Save** at the old address to download your project, then **Open ZIP** at the new address.

## Run locally

You'll need [Node.js](https://nodejs.org/) with npm and a current desktop version of Chrome. The repository includes the soundbanks and previews, so allow about 255 MiB for the extracted files. Once you have the files, you can disconnect from the internet.

```sh
git clone --depth 1 https://github.com/fuyuk4/sutajio.git
cd sutajio
npm start
```

If you prefer to [download the ZIP](https://github.com/fuyuk4/sutajio/archive/refs/heads/main.zip), extract it and run `npm start` in the folder containing `package.json`. There's no dependency installation or build step.

Open **[127.0.0.1:4174](http://127.0.0.1:4174/)** and leave the terminal running. The server listens only on your computer. Use the same browser profile and address each time to see your local projects.

### Make a first track

1. Choose **New project**. The first time you enter the editor, select **Take a tour**. You can replay it from **Help → Take a tour**.
2. Click **BPM** to set the tempo. Open **Add Track → Virtual instruments** to play from your keyboard, or drag an audio or MIDI file onto the timeline.
3. Press **R** to record on the selected track. Allow microphone access if you're recording audio. Right-click a clip for editing tools or open **MIDI Editor** to change individual notes.
4. Choose **Effects** to audition presets, then use **Save** to keep an editable backup.

## What's included

| Tool | What you can do |
| --- | --- |
| Arrangement | Mix up to 32 tracks with groups, take lanes, automation and a piano roll. |
| Instruments | Browse 450 instruments, including 40 editable synths. Star favorites, make pad kits or play a sample across the keyboard. |
| Effects | Start with 216 presets, combine up to 20 of the 74 pedals in a chain and share your presets as JSON. |
| Vocals | Use live pitch correction or edit a recorded phrase in the pitch editor. |
| Mastering | Audition eight presets, adjust intensity and EQ, or compare a reference track locally. |

## Saving and exporting

**Keep a ZIP backup outside the browser.** Autosave uses IndexedDB. Clearing site data or losing a browser profile can remove your projects.

| Action | Result |
| --- | --- |
| **Projects → Save revision** | Keeps a named version in this browser. Restoring an earlier revision creates a new version. |
| **Save** | Downloads a ZIP with the current arrangement, MIDI, applied effects and referenced audio. The project limit is 512 MB. |
| **Open ZIP** | Imports a sutajio ZIP as a separate project. |
| **Export** | Renders a stereo WAV for listening or sharing. |
| **Project → Download → Stems** | Downloads a ZIP of individual track WAV files. |

The project ZIP holds one version. Export reusable effects separately from **Projects → FX presets**. Favorites, other revisions and your kit library stay in the browser.

## Compatibility

The editor uses WebAssembly SIMD, AudioWorklet and AAC decoding. Development and browser checks used Chrome on Windows. Some secondary controls may still need unavailable services or modules.

To move a song from BandLab, export its stems and MIDI, then import those files at the same starting point. These files don't preserve the original effect settings or automation. Cloud project links, collaboration, the online loop library and remote AI processing are unavailable.

## Development

- GitHub Actions tests and publishes the current editor on pushes to `main`. Use `npm run build:pages` to create the static files in `_site/`. The default site path is `/sutajio/`. Set `PAGES_URL` to the full site URL to build for a different path.
- `npm test` checks the local catalogs, instrument and interface assets, tempo editing, favorites, preset files and reference matching.
- `npm run legacy` starts the [earlier editor](http://127.0.0.1:4173/) for older Mocha projects. Its project format and storage are separate.
- The [user guide](docs/guide.md) covers keyboard controls, recording, project history, file formats and implementation details.

## Credits

sutajio is an independent adaptation of BandLab Studio. It includes modified client code and third-party audio engine, instrument and artwork assets. Their respective owners retain their rights. Inter is bundled under the [SIL Open Font License](original/fonts/Inter-LICENSE.txt).
