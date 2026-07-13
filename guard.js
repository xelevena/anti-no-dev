(() => {
  'use strict';

  const nativeSetTimeout = window.setTimeout.bind(window);
  const nativeSetInterval = window.setInterval.bind(window);
  const nativeOpen = window.open.bind(window);

  const sourceOf = (callback) => {
    try {
      return typeof callback === 'function'
        ? Function.prototype.toString.call(callback)
        : String(callback);
    } catch {
      return '';
    }
  };

  const suspiciousPatterns = [
    /\b(?:window\s*\.\s*)?location\s*\.\s*href\s*=/i,
    /\b(?:window\s*\.\s*)?location\s*\.\s*(?:assign|replace)\s*\(/i,
    /\b(?:window\s*\.\s*)?location\s*=/i,
    /\b(?:top|parent)\s*\.\s*location\b/i,
    /\bwindow\s*\.\s*close\s*\(/i,
    /\bwindow\s*\.\s*open\s*\(/i,
    /\b(?:window\s*\.\s*)?opener\s*=\s*null/i
  ];

  const isSuspicious = (callback) =>
    suspiciousPatterns.some((pattern) => pattern.test(sourceOf(callback)));

  let preservedOpener;
  try {
    preservedOpener = window.opener;
    Object.defineProperty(window, 'opener', {
      configurable: true,
      enumerable: true,
      get() {
        return preservedOpener;
      },
      set(value) {
        if (value === null) {
          console.warn('[Anti-Redirect Test] Blocked window.opener = null');
          window.dispatchEvent(new CustomEvent('__anti_redirect_result__', {
            detail: { type: 'opener-null', blocked: true }
          }));
          return;
        }
        preservedOpener = value;
      }
    });
  } catch (error) {
    console.warn('[Anti-Redirect Test] Unable to guard window.opener', error);
  }

  Object.defineProperty(window, 'close', {
    configurable: true,
    enumerable: true,
    writable: false,
    value: function blockedWindowClose() {
      console.warn(
        '[Anti-Redirect Test] Blocked window.close()',
        new Error('window.close call trace').stack
      );
      window.dispatchEvent(new CustomEvent('__anti_redirect_result__', {
        detail: { type: 'close', blocked: true }
      }));
    }
  });

  window.open = function guardedWindowOpen(url, target, features) {
    const normalizedUrl = String(url ?? '').trim();
    const normalizedTarget = String(target ?? '').toLowerCase();

    // Classic scripted-tab-close trick:
    // window.opener = null;
    // window.open('', '_self');
    // window.close();
    if (
      normalizedTarget === '_self' &&
      (normalizedUrl === '' || normalizedUrl === 'about:blank')
    ) {
      console.warn(
        '[Anti-Redirect Test] Blocked window.open("", "_self") close trick'
      );
      window.dispatchEvent(new CustomEvent('__anti_redirect_result__', {
        detail: { type: 'self-open', blocked: true }
      }));
      return null;
    }

    const event = window.event;
    if (!event || !event.isTrusted) {
      console.warn('[Anti-Redirect Test] Blocked automatic window.open()', {
        url, target
      });
      window.dispatchEvent(new CustomEvent('__anti_redirect_result__', {
        detail: { type: 'open', blocked: true }
      }));
      return null;
    }

    return nativeOpen(url, target, features);
  };

  window.setTimeout = function guardedSetTimeout(callback, delay, ...args) {
    if (isSuspicious(callback)) {
      console.warn('[Anti-Redirect Test] Blocked suspicious setTimeout', {
        delay,
        callback: sourceOf(callback)
      });
      window.dispatchEvent(new CustomEvent('__anti_redirect_result__', {
        detail: { type: 'timeout', blocked: true }
      }));
      return 0;
    }
    return nativeSetTimeout(callback, delay, ...args);
  };

  window.setInterval = function guardedSetInterval(callback, delay, ...args) {
    if (isSuspicious(callback)) {
      console.warn('[Anti-Redirect Test] Blocked suspicious setInterval', {
        delay,
        callback: sourceOf(callback)
      });
      window.dispatchEvent(new CustomEvent('__anti_redirect_result__', {
        detail: { type: 'interval', blocked: true }
      }));
      return 0;
    }
    return nativeSetInterval(callback, delay, ...args);
  };

  console.info('[Anti-Redirect Test] Guard v1.3 installed at document_start.');
})();
