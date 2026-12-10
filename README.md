# Blues Backing Studio — local test

Run an HTTP server from this directory, for example `py -m http.server 4187 --bind 127.0.0.1`, and open `http://127.0.0.1:4187/` in Chrome. AudioWorklet requires localhost or HTTPS; opening `index.html` directly is unsupported.

Select **Internal Audio** and press Play to load the sample and SoundFont assets. Select **External MIDI**, then MIDI and MIDI 연결, to choose a Web MIDI output such as BluesBacking. Browser permission and a configured external synthesizer are required for MIDI.

The internal engine currently loads one original Baby Blue region per semitone (notes 28–75), and transposes the closest region for notes outside that range. SF2 is rendered by the SpessaSynth AudioWorklet; the original v3.4 scheduler generates both internal and external MIDI events. The first internal launch loads about 64 MB of assets; later launches may use browser HTTP cache.

The `reference` folder contains the original test page and is not part of the running application. Licensing notices for the bundled sound bank, samples and synthesizer are in `licenses/`. GeneralUser GS's license notes uncertainty about the provenance of some included samples.
