// Entry of the legacy build (`npm run build:legacy`): webOS 4.x TVs, Chromium 53.
// The order matters: the missing APIs before the app, the CSS stand-ins after its styles.
import './polyfills';
import '../main';
import './legacy.css';
