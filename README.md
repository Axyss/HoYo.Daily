<p>
  <img src="docs/banner.png" alt="HoYoDaily: HoYoverse daily check-ins, on autopilot" />
</p>

HoYoDaily is a browser extension that automatically claims your daily HoYoLAB check-in rewards for HoYoverse games.

## Installation

<p>
  <a href="https://chromewebstore.google.com/detail/hoyodaily/ahdcannooodfmkoplicldhfccebmbbem"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/install-chrome-dark.png" /><img src="docs/install-chrome-light.png" width="300" alt="Install for Chrome, Edge, Opera GX and Brave" /></picture></a>&nbsp;
  <a href="https://addons.mozilla.org/firefox/addon/hoyodaily_check_in/"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/install-firefox-dark.png" /><img src="docs/install-firefox-light.png" width="220" alt="Install for Firefox and Zen" /></picture></a>
</p>

## Demo

<p>
  <a href="https://youtu.be/SbStPvYoXX0"><img src="docs/demo.png" width="480" alt="Watch the HoYoDaily demo on YouTube" /></a>
</p>

## Features

<p>
  <img src="docs/hoyodaily-full-1.png" width="258" alt="HoYoDaily popup with every game claimed and a countdown to the next rewards" />
  <img src="docs/hoyodaily-full-2.png" width="258" alt="The six supported games: Genshin Impact, Honkai: Star Rail, Zenless Zone Zero, Honkai Impact 3rd, Tears of Themis and Petit Planet" />
  <img src="docs/hoyodaily-full-3.png" width="258" alt="HoYoDaily reward history showing what each game gave on a past day" />
</p>

## How to use

1. Log in to [HoYoLAB](https://www.hoyolab.com/).
2. Open HoYoDaily and click the games you want to turn on.

Enabled games are claimed once a day. If your browser was closed at the daily reset, they're claimed when you open it that day.

## Development

Requires Node.js 22 or later.

```bash
git clone https://github.com/Axyss/HoYo.Daily.git
cd HoYo.Daily
npm install

npm run build:chrome
npm run build:firefox

# Hot-reload during development
npm run watch
```

The builds are output to `dist/chrome` and `dist/firefox`. Load them unpacked from `chrome://extensions` with developer mode on, or in Firefox from `about:debugging` as a temporary add-on.

## License

This project is licensed under the [MIT license](LICENSE).
