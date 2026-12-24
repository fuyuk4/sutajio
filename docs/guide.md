# sutajio user guide

**[Open the hosted editor](https://fuyuk4.github.io/sutajio/)** in desktop Chrome without installing anything. The hosted editor fetches assets as needed. Projects stay in that browser and are separate from the local version. Use **Save** and **Open ZIP** to move a song between them.

## Local setup for offline use

Run `npm start` with Node.js, then open [sutajio](http://127.0.0.1:4174/) in current desktop Chrome. Keep the local server running while you work. There is no install step. The server binds to the loopback interface. The browser needs WebAssembly SIMD, AudioWorklet and AAC decoding. Recording requires microphone permission.

## Working offline

- Opening or reloading sutajio brings up **Projects**. Select a song and choose **Open project**, search and press Enter, or choose **New project** or **Open ZIP**. The editor waits for your choice before loading a song or starting autosave.
- The first time you open the editor, choose **Take a tour** for a six-step walkthrough. Use the left and right arrows to move between steps and Escape to leave. Replay it from **Help → Take a tour**.
- Click **BPM** to replace the tempo. Enter a number from 40 to 240 and press Enter, or press Escape to cancel. The up and down arrows adjust by one beat per minute. Hold Shift for steps of ten. You can also drag vertically on the tempo control.
- Use **Add Track** or drop audio and MIDI files onto the arrangement. Use **Instrument** for the original keyboard and instrument selector, **Effects** for pedals and **MIDI Editor** or **Editor** for regions.
- **Projects** reopens the local library while editing. Search, open, duplicate or create a song here. You can delete a closed project and its history. The library imports the previous Studio browser session on first use and leaves the old save intact.
- Changes autosave in IndexedDB. Wait for **Saved locally** before closing the tab. The library belongs to this browser profile and address. Keep one editing tab open at a time and keep ZIP backups outside the browser. Clearing site data can erase the whole library.
- In **Projects**, choose **Save revision** to name a version. Autosaves update the same draft for up to five minutes. Named revisions and ZIP saves are kept separately. **Restore** adds a new version and keeps later edits in history. Use the download icon beside any version to export it.
- **Save** downloads a portable ZIP and records a revision. Each ZIP contains one project version, including applied effects, MIDI scores and referenced audio. **Open** imports a ZIP as a separate project. Other revisions, favorite lists, and the reusable preset and kit libraries stay in this browser.
- **Export** renders a stereo WAV through Studio’s mixer. **Project → Download → Stems** renders track WAVs in a ZIP. Project archives have a 512 MB limit. To move the app to another machine, copy the project directory as well as the song ZIP.
- For a song on BandLab, export its stems and MIDI and import them here. This app saves its own ZIP format. Direct cloud revision links, cloud saves, collaboration, publishing and the online loop library are unavailable.

## Studio tools

- Right-click a track header, clip, lane, ruler or MIDI note for its editing menu. Right-click empty space below the tracks to add a track, import audio or MIDI, or toggle snapping.
- Open **Effects** and click **None** or the current preset name to browse 216 presets in eight categories. **Add Effect** opens 74 pedals. Each chain supports up to 20 effects and has a Blend control.
- Choose **Effects → Save preset** to store a chain in **My Presets**. Use **Library** or **Projects → FX presets** to apply, edit, import or export chains. You can star presets, individual pedals and instruments. These favorites persist in this browser.
- Preset files use the `studio-fx-1` JSON format. Import also accepts a single object with `name` or `displayName` and an `effects` array, or a list of those objects. Each effect needs a local pedal `slug`, a `params` object and an optional boolean `bypass`. Export an existing chain for an example.
- Choose **Add Track → Sampler → Pads** to import or record audio into a pad. Choose **Save** in the sampler to reuse the kit in **My Kits**. Choose **Sampler → Keyboard** and drop an audio file or click **Import audio** to play one sample at different pitches.
- **Record Video** saves up to three minutes to an MP4 file on supported browsers. Pick the tab or screen to capture in Chrome’s sharing dialog.
- Open **Instrument → Browse Instruments → Editable Synths** for the 40 synths with live controls. The full library has 450 instruments. Sessions support 32 tracks, track groups and take lanes.
- On a voice track, **Pitch correction** offers 24 presets. Select an audio region and choose **Editor → Pitch editor** to edit pitch manually. Right-click an audio clip for Normalize and eligible vocal clips for **Trim vocals**.
- Use **Mastering** in the transport bar to audition eight presets, change intensity and adjust EQ. Choose **Apply** to keep the changes. **Reference Matching** compares relative bass, midrange, treble and level locally for a song and reference at least ten seconds long. It keeps the selected preset and suggests settings using the local algorithm in `original/reference-match.js`. Only the resulting settings are saved in the project.
- The offline build uses no online membership or billing service. Tools that need remote processing, including stem separation, voice cleanup, voice transformation, AI harmonization, cloud audio-to-MIDI conversion and generative composition, are unavailable.

## Implementation

The default page boots the shipped AngularJS and Vue Studio bundle, including the original mix editor, arrangement, transport, MIDI and audio editors, effects controls and recording workflow. The original WASM engine runs through its AudioWorklet host with a static Emscripten binding adapter. The pitch editor and effect visualizations use the Canvas renderer. Run `npm test` to check instrument assets, FX artwork, preset import and export, favorites and local reference comparison.

- `original/web-app/` holds the modified public bundles, partials, artwork and workers. The core modules are `CAXGL3Ko.js`, `D-8g4gUT.js` and `DSsUTr0G.js`. Their site bootstrap, resource URLs, catalog filtering and project actions were adapted to local use.
- `original/offline.js` starts Studio without a website account, initializes the revision, redirects service calls to local resources and handles project persistence. `project.js` supplies ZIP, IndexedDB and download helpers. `original-server.mjs` restricts page resources to local files. No HAR, login data or cloud service is required.
- `original/library.js` stores projects, revisions, reusable presets and sampler kits in IndexedDB. Audio shared by multiple revisions is stored once per project. `original/library-ui.js` connects the library to Studio and `original/presets.js` validates chains against the local effects catalog.
- `original/layout.css` is the Studio stylesheet. `original/mocha.css` defines the Catppuccin Mocha palette and typography. Studio loads Inter Variable 4.1 locally from `original/fonts/` under the [SIL Open Font License](../original/fonts/Inter-LICENSE.txt).
- This is an adapted client build. Some secondary actions can still depend on missing services or lazy modules. The code does not include BandLab’s backend. The new project format is separate from the earlier Mocha editor.

## Earlier Mocha projects

Use `npm run legacy` and open [the earlier editor](http://127.0.0.1:4173/) for projects made before the original Studio interface was integrated. Its local storage remains separate.

---

## Legacy editor reference

The legacy version of sutajio is a self-contained browser music studio with a Catppuccin Mocha interface. All application files are bundled locally. It uses browser APIs for recording, sound synthesis, editing, rendering, and project storage.

## Run locally

Use a recent Node.js release and a current desktop browser. Run the legacy command in the project directory.

```sh
npm run legacy
```

Open [sutajio legacy](http://127.0.0.1:4173). The local server only serves the app files. Keep it running while using the studio. The app has no package dependencies or external asset requests and works with internet access disconnected. If you use another local static server, include the entire `engine/` directory and serve WASM as `application/wasm`. Use a browser with AudioWorklet, WebAssembly SIMD, and M4A/AAC decoding. Chrome on Windows was tested.

## Make or import a song

1. Select an audio track and use the red button to record from the microphone. Use **Import audio / MIDI** or drag in local audio files and type 0 or 1 MIDI files. Files are placed at the playhead.
2. Select an instrument track, open **Editor**, and choose a sound from **Instrument**. New MIDI tracks start with Grand Piano. Add a MIDI clip and click the piano roll to add notes, or use **Record MIDI keys** to capture the computer keyboard. The Beat, Chords, and Bassline buttons insert editable patterns.
3. Drag clips to move them. Drag the lower left or right edge to trim. Trimming MIDI from the left removes the trimmed notes, and Undo restores them. Use clip controls to set position or length, split at the playhead, duplicate, or delete. Use each track's volume, pan, mute and solo controls to mix. Add or reorder effects and add volume or pan automation points at the playhead.
4. Choose a grid subdivision beside the magnet in the ruler. A trailing T indicates triplets. Dragging a clip snaps to the grid, a nearby clip end, or the playhead. **Quantize** aligns the selected MIDI clip's note starts with the project grid and supports Undo.
5. Use **Save** to download a ZIP with recordings, imported media, MIDI, instrument IDs, and mix settings. Keep the bundled soundbank library with the app when moving to another computer. Choose **Open project ZIP** in the top-left menu to load a legacy project or import audio and MIDI files from a ZIP. The current project autosaves to the browser profile. Use **Export** for a rendered stereo WAV mix.

For a BandLab song, export individual stems and available MIDI and import them together at the start of the timeline. Native BandLab revision import is pending a representative editable project and its corresponding media. Stems contain rendered audio and MIDI carries notes. Import does not recover the original effect settings, track automation, or instrument presets from those exports.

## Local audio engine

Select a track and open **Effects**. The **sutajio · WASM** group runs the original SIMD WebAssembly engine for both live playback and WAV export. The **sutajio · Web Audio** group uses Web Audio and keeps previous ZIPs playable. Both groups can be mixed in one chain. The engine needs a browser supporting WebAssembly SIMD and AudioWorklet.

The local binary is BandLab's `libaudioengine-a98d56dfa8.wasm`. The module factory in `engine/runtime.js` comes from `libaudioengine-4359ac182c.js`, with local startup and static Embind dispatch. The processor connects the original audio source, transport, LiveEffectChain and audio sink. The catalog contains the 59 effects marked visible and non-membership in this engine build, plus four non-membership presets whose entire chains use these effects. Some effect names include “Pro” even though their embedded membership flag is false. The shared binary also contains other processors. Only the catalog entries are selectable.

## Instruments, recording, and arrangement

The local library contains 410 instruments from BandLab's v4.3 soundbank catalog. The selection excludes deprecated entries, editable member instruments, and entries in the members collection or filter. The bank files occupy about 206 MB and load from the local server on demand. The engine runs 104 virtual analog and 11 FM presets with its original VASynth and FMSynth processors. For 295 sample instruments the browser decodes local M4A files to 44.1 kHz PCM WAV. The worklet loads those files and the original bank manifest into BandLab’s WASM filesystem using the Studio soundbank layout. MixHandler.addSynthTrack creates the instrument. BandLab’s MIDI source and mixer play the notes during live monitoring and export. Loading a large bank for the first time may cause a delay. The original eight Mocha voices remain available.

The microphone sends mono PCM blocks from an AudioWorklet to BandLab's AudioRecorderNode, which writes WAV audio into the engine's in-memory filesystem. The browser stores the resulting take with the project. The arrangement uses BandLab's Transport for tick conversion and grid quantization, with clip-end and playhead snapping adapted from the editor. The timeline runs the bar-mode EditorGrid ruler and EditorWaveform renderer from CAXGL3Ko.js with the original peak-bin and MIDI timing helpers, adapted to the local project model. Clip styles use Studio’s region and ruler rules with Mocha colors. Track controls, gestures, clip storage, scheduling and the final mix remain local implementations.

## Current coverage

Exact sound parity is unverified. MIDI import uses note events and the first tempo when the project is empty. Choose instruments manually for imported tracks. MIDI program changes and tempo maps are unsupported. Project ZIPs are capped at 512 MB and WAV export at 20 minutes.
