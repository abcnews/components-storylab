# 📖 🧪 components-storylab

A live repo containing reusable components and snippts by Story Lab. This repo is subject to change.

## Installation

1. Install the package:
   ```sh
   npm i @abcnews/components-storylab
   ```
2. Add the package to your `aunty` config's `includedDependencies` array in `package.json` so it gets built properly:
   ```js
     "aunty": {
       "type": "svelte",
       "build": {
         "includedDependencies": [
           "@abcnews/components-storylab"
         ]
       }
     }
   ```

## Components

### 🌃 initDarkModeIframe

Initialises dark mode inside an iframe, following the parent page.

```ts
import { initDarkModeIframe } from "@abcnews/components-storylab";

// Initialise this as early as possible to prevent flashes
// of the wrong background colour.
initDarkModeIframe();
```

The scheme comes from, in priority order:

1. A `{ type: 'data-scheme', value: 'light' | 'dark' }` postMessage from the parent window.
2. The URL: `dark=true|false` (added by Odyssey) or `scheme=light|dark`.
3. `prefers-color-scheme`.

It sets `data-scheme="light|dark"` on `<body>` for your styles to target (matching Odyssey), and on `<html>` a matching `color-scheme` and a transparent background. Safari needs that `color-scheme` on `<html>` to keep the iframe transparent. It returns a function that removes its listeners.

### 🌏 MapLibre

Tools and components for working with MapLibre. The `utils` export gives you the
tools to do this yourself, whereas the MapLibreLoader component handles it for
you in Svelte. Import these from `@abcnews/components-storylab/mapLibre`.

#### MapLibreLoader

Call back when MapLibre is loaded. Passes the `maplibre` namespace and a root
node for you to use.

```ts
import type { maplibregl } from "@abcnews/components-storylab/mapLibre";
import { MapLibreLoader, utils } from "@abcnews/components-storylab/mapLibre";

// Load MapLibre and use it in your component
const { loadMapLibre, STYLE_BRIGHT, STYLE_LIGHT } = utils;

// Example of using MapLibreLoader in a Svelte component
<MapLibreLoader
  onLoad={({ rootNode, maplibregl }) => {
    const map = new maplibregl.Map({
      container: rootNode,
      style: STYLE_BRIGHT,
    });
    return map;
  }}
/>
```

If you return the Map from `onLoad`, you can componentise your viz and access it
from child components with:

```ts
let { map } = getContext<Map>("mapInstance");
```

This component will attempt to keep the map stable, so you can not change
props after the fact. If you want to destroy the map and create a new one
when props change, wrap it in a {#key}{/key} block/

### TypographyProvider

Wrap your app in this component to get easy access to ABC fonts and use ABCSans by default for all child components.

```svelte
<script>
  import {TypographyProvider} from '@abcnews/components-storylab';
</script>

<TypographyProvider>
  <p>This will be typeset in ABC Sans</p>
</TypographyProvider>
```
It also provides CSS custom props you can use to apply various ABC font stacks in your own styles. They're namespaced `--sl-` for Story Lab to avoid clashes.

```
--sl-font-stack-sans
--sl-font-stack-serif
--sl-font-stack-rounded
--sl-font-stack-contensed
--sl-font-stack-monospace
```

## Developing

See [DEVELOPMENT.md](DEVELOPMENT.md)
