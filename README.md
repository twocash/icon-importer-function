# Icon Library Importer

Fetches and consolidates **22,348 icons** from six popular icon libraries into a single JSON file.

## What This Does

Creates a unified icon database in JSON format, perfect for:
- Building icon picker components
- Design system libraries
- Documentation sites
- Icon search tools
- React/Vue/Svelte icon components

## Supported Libraries (Actual Results)

| Library | Icon Count | Styles | Notes |
|---------|------------|--------|-------|
| **Phosphor** | 9,072 | regular, bold, duotone, fill, light, thin | Most comprehensive |
| **Tabler** | 5,963 | regular (outline) | Enterprise-focused |
| **Remix Icon** | 3,135 | regular (line), fill | Wide category coverage |
| **Iconoir** | 1,671 | regular | Minimalist aesthetic |
| **Lucide** | 1,535 | regular | Fork of Feather Icons |
| **Heroicons** | 972 | outline, solid, mini | Tailwind's official set |
| **TOTAL** | **22,348** | 13 unique styles | 13 MB file size |

## Quick Start

**Prerequisites:** Node.js 14+ installed

**Step 1: Install icon library packages**
```bash
npm install
```

**Step 2: Run the importer**
```bash
npm run import
```

**Step 3: Use the generated file**
```bash
# Output: icons-complete.json (13 MB, 22,348 icons)
```

**Runtime:** 10-30 seconds (after npm install completes)

## Output Structure

```json
{
  "version": "1.0.0",
  "generated": "2025-11-14T01:06:20.175Z",
  "totalIcons": 22348,
  "libraries": ["lucide", "phosphor", "iconoir", "tabler", "remix", "heroicons"],
  "icons": [
    {
      "id": "lucide:rocket:regular",
      "name": "rocket",
      "library": "lucide",
      "style": "regular",
      "svgContent": "<path d='M4.5 16.5c-1.5...' />"
    }
  ]
}
```

## ID Format

Each icon has a unique ID: `library:icon-name:style`

Examples:
- `lucide:rocket:regular`
- `phosphor:rocket-launch:bold`
- `heroicons:rocket-launch:outline`
- `remix:rocket-2-fill:fill`

## Using the Icons

**In React:**
```jsx
import icons from './icons-complete.json';

function Icon({ id, size = 24 }) {
  const icon = icons.icons.find(i => i.id === id);
  
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: icon.svgContent }}
    />
  );
}

// Usage
<Icon id="lucide:rocket:regular" size={32} />
```

**Building an Icon Picker:**
```javascript
import icons from './icons-complete.json';

// Search icons
function searchIcons(query) {
  return icons.icons.filter(icon => 
    icon.name.includes(query.toLowerCase())
  );
}

// Group by library
const byLibrary = icons.icons.reduce((acc, icon) => {
  acc[icon.library] = acc[icon.library] || [];
  acc[icon.library].push(icon);
  return acc;
}, {});
```

## Files Included

- `icon-importer-npm.js` - Main script (NPM-based, recommended)
- `icon-importer.js` - Git-based alternative (requires direct GitHub access)
- `package.json` - Dependencies and scripts
- `icons-complete.json` - Generated output (13 MB)

## Customization

Edit `icon-importer-npm.js` to:
- Skip specific libraries (comment out processor functions)
- Add custom filtering logic
- Change output format
- Add metadata (categories, tags, etc.)

## Performance Tips

**Loading in the browser:**
- Don't load the full 13 MB file on page load
- Use code-splitting or lazy loading
- Consider building a filtered subset for production
- Use a search index (Fuse.js, Lunr.js)

**Building a subset:**
```javascript
// Create a smaller file with just 100 most common icons
const popularIcons = icons.icons
  .filter(icon => POPULAR_NAMES.includes(icon.name))
  .slice(0, 100);
```

## Alternative: Git-Based Approach

If you need the absolute latest icons directly from GitHub:

```bash
npm run import-git
```

**Note:** Requires Git installed and direct GitHub access. Slower but doesn't rely on npm package versions.

## Troubleshooting

**Error: "Cannot find module 'lucide-static'"**
- Run: `npm install`

**Out of memory error**
- Increase heap size: `node --max-old-space-size=4096 icon-importer-npm.js`

**Icons look wrong in browser**
- Check viewBox attribute (most icons use `0 0 24 24`)
- Verify stroke/fill attributes match icon style
- Some icons (Phosphor duotone) need special handling

**File too large for my use case**
- Build a filtered subset (see Performance Tips)
- Use on-demand loading via API/CDN
- Split by library into separate files

## License

This tool is MIT licensed. Icon libraries have their own licenses:
- Lucide: ISC
- Phosphor: MIT
- Iconoir: MIT
- Tabler: MIT
- Remix Icon: Apache 2.0
- Heroicons: MIT

**Always check individual library licenses before commercial use.**
