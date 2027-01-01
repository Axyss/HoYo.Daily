<p align="center">
  <img src="./public/icon128.png" alt="HoYoDaily Logo" width="128"/>
</p>

## Overview
HoYoDaily is a browser extension that automatically claims your daily check-in rewards for HoYoverse games.
<br>
_Just set it up and forget about it! 🚀_

### Currently supporting:
- Genshin Impact
- Honkai Star Rail
- Zenless Zone Zero
- Honkai Impact 3rd
- Tears of Themis
- Petit Planet

## Supported Browsers
&nbsp;
<img src="docs/chrome.svg" width=40 alt="Chrome Logo" />
&nbsp;
<img src="docs/firefox.svg" width=40 alt="Firefox Logo" />
&nbsp;
<img src="docs/edge.svg" width=40 alt="Edge Logo" />
&nbsp;
<img src="docs/opera-gx.svg" width=40 alt="Opera Logo" />
&nbsp;
<img src="docs/brave.svg" width=40 alt="Brave Logo" />
&nbsp;
<img src="docs/zen.svg" width=40 alt="Zen Logo" />
&nbsp;

_And probably other Chromium-based browsers, but I haven't tested those_

## Screenshots
<p float="left">
  <img src="./docs/hoyodaily-full-1.png" width=700 />
  <img src="./docs/hoyodaily-full-2.png" width=700 />
</p>

## Installation
Download the extension from one of the following stores:
<p float="left">
  <a href="https://chromewebstore.google.com/detail/hoyodaily/ahdcannooodfmkoplicldhfccebmbbem" target="_blank">
    <img src="https://developer.chrome.com/static/docs/webstore/branding/image/UV4C4ybeBTsZt43U4xis.png" alt="Download from Chrome Store" />
  </a>
  &nbsp;
  <a href="https://addons.mozilla.org/es-ES/firefox/addon/hoyodaily_check_in/" target="_blank">
    <img src="https://extensionworkshop.com/assets/img/documentation/publish/get-the-addon-178x60px.dad84b42.png" alt="Download from Firefox Store" />
  </a>
</p>

## Development

### Prerequisites
- Node.js v22 or higher
- npm

### Getting Started

1. Clone the repository
   ```bash
   git clone https://github.com/Axyss/HoYo.Daily.git
   cd HoYoDaily
   ```

2. Install dependencies
   ```bash
   npm install
   ```
   
3. Build the extension based on the target browser
   ```bash
   npm run build:chrome
   npm run build:firefox
   ```

4. (Optional) For hot-reload during development
   ```bash
   npm run watch
   ```

## License

This project is licensed under the [MIT license](LICENSE).

