// What Chromium 53 (webOS 4.x) lacks and core-js does not supply. Only the legacy build loads this.
import 'abortcontroller-polyfill/dist/polyfill-patch-fetch';
import ResizeObserverPolyfill from 'resize-observer-polyfill';
import { installDom } from './dom';
import { installIntl } from './intl';

window.ResizeObserver ??= ResizeObserverPolyfill;
installDom();
installIntl();
