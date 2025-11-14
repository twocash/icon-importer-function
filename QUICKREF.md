# Quick Reference Guide

## Icon ID Format
```
library:icon-name:style
```

Examples:
- `lucide:rocket:regular`
- `phosphor:rocket-launch:bold`
- `heroicons:rocket-launch:outline`

## Common Searches

### Find all variants of an icon across libraries
```javascript
const rocketIcons = icons.icons.filter(icon => 
  icon.name.includes('rocket')
);
// Returns: 23 icons across all libraries
```

### Get all icons from one library
```javascript
const lucideIcons = icons.icons.filter(icon => 
  icon.library === 'lucide'
);
// Returns: 1,535 icons
```

### Find icons by style
```javascript
const boldIcons = icons.icons.filter(icon => 
  icon.style === 'bold'
);
// Returns: 1,512 Phosphor bold icons
```

## Popular Icon Names to Search

Here are the top icon categories across all libraries:

### Navigation
- arrow-right, arrow-left, arrow-up, arrow-down
- chevron-right, chevron-left, chevron-up, chevron-down
- caret-right, caret-left, caret-up, caret-down

### Actions
- check, x, plus, minus
- edit, trash, download, upload
- save, copy, share, send

### Media
- play, pause, stop
- volume, music, video
- camera, image, file

### Interface
- menu, search, settings
- home, user, bell
- heart, star, bookmark

### Communication
- mail, message, phone
- chat, comment, notification

### Business
- calendar, clock, chart
- folder, document, briefcase
- tag, bookmark, archive

### Directional
- External: external-link, open-in-new
- Internal: link, chain, anchor
- Location: map-pin, location, compass

## Style Comparison

### Phosphor (most options)
- `regular` - Standard weight (recommended)
- `bold` - Heavier strokes
- `light` - Thinner strokes  
- `thin` - Lightest weight
- `fill` - Filled/solid
- `duotone` - Two-tone style

### Heroicons (size variants)
- `outline` - 24x24 outline (default)
- `solid` - 24x24 filled
- `mini` - 20x20 filled (compact)

### Remix Icon
- `regular` - Line style (outline)
- `fill` - Filled/solid

### Others
- Lucide, Iconoir, Tabler: `regular` only

## SVG Attributes by Library

Most icons expect these default attributes:

```html
<svg
  width="24"
  height="24"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  <!-- icon.svgContent goes here -->
</svg>
```

**Exceptions:**
- Phosphor: `viewBox="0 0 256 256"` (256x256 canvas)
- Heroicons Mini: `viewBox="0 0 20 20"` (20x20 canvas)

## Common Use Cases

### Icon Picker Component
```javascript
// Group by category (you'll need to add categories)
const categories = {
  'Navigation': ['arrow', 'chevron', 'caret'],
  'Actions': ['check', 'x', 'plus', 'edit'],
  'Media': ['play', 'pause', 'music'],
};

function getIconsByCategory(category) {
  const keywords = categories[category];
  return icons.icons.filter(icon =>
    keywords.some(keyword => icon.name.includes(keyword))
  );
}
```

### Icon Search with Autocomplete
```javascript
function autocomplete(query, limit = 10) {
  const lowerQuery = query.toLowerCase();
  return icons.icons
    .filter(icon => icon.name.startsWith(lowerQuery))
    .slice(0, limit)
    .map(icon => ({
      label: `${icon.name} (${icon.library})`,
      value: icon.id
    }));
}
```

### Dynamic Icon Loading
```javascript
// Split large JSON into chunks for lazy loading
function createChunks(chunkSize = 1000) {
  const chunks = [];
  for (let i = 0; i < icons.icons.length; i += chunkSize) {
    chunks.push({
      start: i,
      end: i + chunkSize,
      icons: icons.icons.slice(i, i + chunkSize)
    });
  }
  return chunks;
}
```

## File Size Optimization

### Method 1: Create library-specific files
```javascript
// Generate separate files for each library
const libraries = ['lucide', 'phosphor', 'iconoir', 'tabler', 'remix', 'heroicons'];

libraries.forEach(lib => {
  const libIcons = icons.icons.filter(icon => icon.library === lib);
  fs.writeFileSync(
    `icons-${lib}.json`,
    JSON.stringify({ icons: libIcons }, null, 2)
  );
});

// Result: 6 smaller files instead of 1 large file
```

### Method 2: Extract only icon names (for search)
```javascript
// Lightweight search index (KB instead of MB)
const searchIndex = icons.icons.map(icon => ({
  id: icon.id,
  name: icon.name,
  library: icon.library,
  style: icon.style
}));

// Load full SVG content on-demand via API
```

### Method 3: Minify JSON
```javascript
// Remove whitespace (reduces ~30%)
fs.writeFileSync(
  'icons-complete.min.json',
  JSON.stringify(icons)
);

// 13 MB → ~9 MB
```

## Browser Performance Tips

1. **Don't load all icons upfront**
   - Use pagination or virtual scrolling
   - Load only visible icons

2. **Index by ID for O(1) lookup**
   ```javascript
   const iconMap = new Map(
     icons.icons.map(icon => [icon.id, icon])
   );
   const icon = iconMap.get('lucide:rocket:regular');
   ```

3. **Use Web Workers for search**
   ```javascript
   // search-worker.js
   self.onmessage = (e) => {
     const results = icons.icons.filter(icon =>
       icon.name.includes(e.data.query)
     );
     self.postMessage(results);
   };
   ```

4. **Cache rendered SVG strings**
   ```javascript
   const svgCache = new Map();
   
   function getSvg(iconId) {
     if (svgCache.has(iconId)) {
       return svgCache.get(iconId);
     }
     const svg = renderIcon(iconId);
     svgCache.set(iconId, svg);
     return svg;
   }
   ```

## Next Steps

1. **Add categories** - Tag icons with categories for better organization
2. **Add keywords** - Include synonyms for better search
3. **Add preview images** - Generate PNG previews for documentation
4. **Build API** - Create REST API for on-demand icon serving
5. **Add TypeScript types** - Generate .d.ts for better DX

## Need Help?

- Check `examples.js` for working code samples
- Read library-specific docs for unique features
- File issues on GitHub repos for library-specific bugs
