export type ColourScheme = 'light' | 'dark';

/** postMessage type the parent sends to set the scheme */
export const SCHEME_MESSAGE_TYPE = 'data-scheme';

export type SchemeMessage = { type: typeof SCHEME_MESSAGE_TYPE; value: ColourScheme };

const isColourScheme = (value: unknown): value is ColourScheme => value === 'light' || value === 'dark';

/** Scheme from the URL, if any. Odyssey needs this because Safari doesn't pass the parent's color-scheme through. */
export const getUrlScheme = (search = window.location.search): ColourScheme | undefined => {
  const params = new URLSearchParams(search);
  const darkParam = params.get('dark');
  if (darkParam === 'true') return 'dark';
  if (darkParam === 'false') return 'light';

  const schemeParam = params.get('scheme');
  return isColourScheme(schemeParam) ? schemeParam : undefined;
};

/** Call as early as possible to avoid a flash of the wrong background. */
export default function initDarkModeIframe(): () => void {
  const rootEl = document.documentElement;

  // 1. Transparent background so the parent page shows through
  rootEl.style.setProperty('background-color', 'transparent');

  let currentScheme: ColourScheme | undefined;
  const applyBodyScheme = () => {
    if (document.body && currentScheme) document.body.dataset.scheme = currentScheme;
  };
  // <body> may not exist yet if this runs from a <script> in <head>
  if (!document.body) document.addEventListener('DOMContentLoaded', applyBodyScheme, { once: true });

  const setScheme = (scheme: ColourScheme) => {
    currentScheme = scheme;
    // data-scheme goes on <body>, matching Odyssey and our other platforms
    applyBodyScheme();
    // color-scheme goes on <html>, and must match the parent's <iframe> color-scheme, or browsers
    // (Safari especially) paint an opaque background instead of staying transparent
    rootEl.style.setProperty('color-scheme', scheme);
  };

  let isSetByParent = false;

  // 2. Initial scheme from the URL, else the system preference
  const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const urlScheme = getUrlScheme();
  if (urlScheme) isSetByParent = true;
  setScheme(urlScheme ?? (darkQuery.matches ? 'dark' : 'light'));

  // 3. Follow system preference changes until the parent sets the scheme
  const onPreferenceChange = (event: MediaQueryListEvent) => {
    if (isSetByParent) return;
    setScheme(event.matches ? 'dark' : 'light');
  };
  darkQuery.addEventListener('change', onPreferenceChange);

  // 4. Follow scheme messages from the parent, same { type, value } shape as embed-size
  const onMessage = (event: MessageEvent) => {
    if (event.source !== window.parent) return;

    const { type, value } = (event.data ?? {}) as Partial<SchemeMessage>;
    if (type !== SCHEME_MESSAGE_TYPE || !isColourScheme(value)) return;

    isSetByParent = true;
    setScheme(value);
  };
  window.addEventListener('message', onMessage);

  return () => {
    darkQuery.removeEventListener('change', onPreferenceChange);
    window.removeEventListener('message', onMessage);
    document.removeEventListener('DOMContentLoaded', applyBodyScheme);
  };
}
