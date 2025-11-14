// Example usage of the generated icons-complete.json

// ============================================
// 1. LOAD THE ICONS
// ============================================

const icons = require('./icons-complete.json');

console.log(`Total icons: ${icons.totalIcons}`);
console.log(`Libraries: ${icons.libraries.join(', ')}`);

// ============================================
// 2. SEARCH BY NAME
// ============================================

function searchIcons(query) {
  return icons.icons.filter(icon => 
    icon.name.toLowerCase().includes(query.toLowerCase())
  );
}

// Find all rocket icons
const rocketIcons = searchIcons('rocket');
console.log(`\nFound ${rocketIcons.length} rocket icons:`);
rocketIcons.slice(0, 5).forEach(icon => {
  console.log(`  - ${icon.id}`);
});

// ============================================
// 3. FILTER BY LIBRARY
// ============================================

function getIconsByLibrary(libraryName) {
  return icons.icons.filter(icon => icon.library === libraryName);
}

const lucideIcons = getIconsByLibrary('lucide');
console.log(`\nLucide has ${lucideIcons.length} icons`);

// ============================================
// 4. GET SPECIFIC ICON
// ============================================

function getIcon(id) {
  return icons.icons.find(icon => icon.id === id);
}

const icon = getIcon('lucide:rocket:regular');
if (icon) {
  console.log(`\nIcon: ${icon.name}`);
  console.log(`SVG Content: ${icon.svgContent.substring(0, 50)}...`);
}

// ============================================
// 5. GROUP BY LIBRARY AND STYLE
// ============================================

function groupIcons() {
  return icons.icons.reduce((acc, icon) => {
    const key = `${icon.library}:${icon.style}`;
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
}

const grouped = groupIcons();
console.log('\nIcons by library and style:');
Object.entries(grouped)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 10)
  .forEach(([key, count]) => {
    console.log(`  ${key.padEnd(30)} ${count}`);
  });

// ============================================
// 6. GENERATE SVG ELEMENT (BROWSER)
// ============================================

function createSvgElement(iconId, size = 24) {
  const icon = getIcon(iconId);
  if (!icon) return null;
  
  return `<svg
    width="${size}"
    height="${size}"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
  >${icon.svgContent}</svg>`;
}

// ============================================
// 7. REACT COMPONENT EXAMPLE
// ============================================

const reactExample = `
import icons from './icons-complete.json';

export function Icon({ id, size = 24, className = '' }) {
  const icon = icons.icons.find(i => i.id === id);
  
  if (!icon) {
    console.warn(\`Icon not found: \${id}\`);
    return null;
  }
  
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
      className={className}
      dangerouslySetInnerHTML={{ __html: icon.svgContent }}
    />
  );
}

// Usage:
// <Icon id="lucide:rocket:regular" size={32} className="text-blue-500" />
`;

// ============================================
// 8. CREATE FILTERED SUBSET
// ============================================

function createSubset(iconIds) {
  return {
    version: icons.version,
    generated: new Date().toISOString(),
    totalIcons: iconIds.length,
    libraries: icons.libraries,
    icons: icons.icons.filter(icon => iconIds.includes(icon.id))
  };
}

// Example: Create a subset with just arrow icons
const arrowIcons = icons.icons
  .filter(icon => icon.name.includes('arrow'))
  .map(icon => icon.id);

const arrowSubset = createSubset(arrowIcons.slice(0, 20));
console.log(`\nCreated subset with ${arrowSubset.totalIcons} arrow icons`);

// ============================================
// 9. SEARCH WITH FUZZY MATCHING
// ============================================

function fuzzySearch(query, maxResults = 10) {
  const lowerQuery = query.toLowerCase();
  
  return icons.icons
    .map(icon => ({
      ...icon,
      score: icon.name.includes(lowerQuery) ? 
        1 / (icon.name.length - lowerQuery.length + 1) : 0
    }))
    .filter(icon => icon.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults);
}

const fuzzyResults = fuzzySearch('play', 5);
console.log('\nFuzzy search for "play":');
fuzzyResults.forEach(icon => {
  console.log(`  - ${icon.id} (score: ${icon.score.toFixed(3)})`);
});

// ============================================
// 10. EXPORT FILTERED JSON FILES
// ============================================

const fs = require('fs');

function exportLibrary(libraryName) {
  const libraryIcons = getIconsByLibrary(libraryName);
  const output = {
    version: icons.version,
    generated: new Date().toISOString(),
    totalIcons: libraryIcons.length,
    library: libraryName,
    icons: libraryIcons
  };
  
  const filename = `icons-${libraryName}.json`;
  fs.writeFileSync(filename, JSON.stringify(output, null, 2));
  console.log(`\nExported ${libraryIcons.length} icons to ${filename}`);
}

// Uncomment to export individual library files:
// exportLibrary('lucide');
// exportLibrary('phosphor');

console.log('\n--- Examples Complete ---');
console.log('See the code above for usage patterns');
