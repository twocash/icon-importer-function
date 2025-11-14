#!/usr/bin/env node

// Verification script for icons-complete.json

const fs = require('fs');
const path = require('path');

console.log('═══════════════════════════════════════');
console.log('  ICON FILE VERIFICATION');
console.log('═══════════════════════════════════════\n');

const iconFile = path.join(__dirname, 'icons-complete.json');

// Check if file exists
if (!fs.existsSync(iconFile)) {
  console.error('✗ icons-complete.json not found!');
  console.log('\nRun: npm run import');
  process.exit(1);
}

// Load and parse
let icons;
try {
  const data = fs.readFileSync(iconFile, 'utf-8');
  icons = JSON.parse(data);
  console.log('✓ File loaded and parsed successfully');
} catch (error) {
  console.error('✗ Failed to parse JSON:', error.message);
  process.exit(1);
}

// Check structure
console.log('\nSTRUCTURE VALIDATION:');
console.log(`  Version: ${icons.version || '✗ missing'}`);
console.log(`  Generated: ${icons.generated || '✗ missing'}`);
console.log(`  Total Icons: ${icons.totalIcons || '✗ missing'}`);
console.log(`  Libraries: ${icons.libraries ? icons.libraries.length : '✗ missing'}`);
console.log(`  Icon Array: ${icons.icons ? icons.icons.length : '✗ missing'}`);

// Verify counts match
if (icons.totalIcons !== icons.icons.length) {
  console.error('\n✗ Mismatch: totalIcons != icons.length');
  process.exit(1);
}

// Check all libraries present
const expectedLibraries = ['lucide', 'phosphor', 'iconoir', 'tabler', 'remix', 'heroicons'];
const missingLibs = expectedLibraries.filter(lib => !icons.libraries.includes(lib));

if (missingLibs.length > 0) {
  console.error(`\n✗ Missing libraries: ${missingLibs.join(', ')}`);
} else {
  console.log('\n✓ All 6 libraries present');
}

// Sample icons
console.log('\nICON SAMPLES:');
const samples = [
  icons.icons[0],
  icons.icons[Math.floor(icons.icons.length / 2)],
  icons.icons[icons.icons.length - 1]
];

samples.forEach((icon, i) => {
  console.log(`\n  Sample ${i + 1}:`);
  console.log(`    ID: ${icon.id}`);
  console.log(`    Name: ${icon.name}`);
  console.log(`    Library: ${icon.library}`);
  console.log(`    Style: ${icon.style}`);
  console.log(`    SVG Length: ${icon.svgContent.length} chars`);
});

// Validate all icons have required fields
console.log('\nFIELD VALIDATION:');
const requiredFields = ['id', 'name', 'library', 'style', 'svgContent'];
let invalidCount = 0;

icons.icons.forEach((icon, index) => {
  const missing = requiredFields.filter(field => !icon[field]);
  if (missing.length > 0) {
    invalidCount++;
    if (invalidCount <= 5) {
      console.log(`  ✗ Icon ${index}: missing ${missing.join(', ')}`);
    }
  }
});

if (invalidCount === 0) {
  console.log('  ✓ All icons have required fields');
} else {
  console.log(`  ✗ ${invalidCount} icons have missing fields`);
}

// Check for duplicate IDs
console.log('\nDUPLICATE CHECK:');
const ids = new Set();
let duplicates = 0;

icons.icons.forEach(icon => {
  if (ids.has(icon.id)) {
    duplicates++;
    if (duplicates <= 5) {
      console.log(`  ✗ Duplicate ID: ${icon.id}`);
    }
  }
  ids.add(icon.id);
});

if (duplicates === 0) {
  console.log('  ✓ No duplicate IDs found');
} else {
  console.log(`  ✗ ${duplicates} duplicate IDs found`);
}

// Library breakdown
console.log('\nLIBRARY BREAKDOWN:');
const byLibrary = {};
icons.icons.forEach(icon => {
  byLibrary[icon.library] = (byLibrary[icon.library] || 0) + 1;
});

Object.entries(byLibrary)
  .sort((a, b) => b[1] - a[1])
  .forEach(([lib, count]) => {
    const pct = ((count / icons.totalIcons) * 100).toFixed(1);
    console.log(`  ${lib.padEnd(12)} ${count.toString().padStart(6)} (${pct}%)`);
  });

// Style breakdown
console.log('\nSTYLE BREAKDOWN:');
const byStyle = {};
icons.icons.forEach(icon => {
  byStyle[icon.style] = (byStyle[icon.style] || 0) + 1;
});

Object.entries(byStyle)
  .sort((a, b) => b[1] - a[1])
  .forEach(([style, count]) => {
    console.log(`  ${style.padEnd(12)} ${count.toString().padStart(6)}`);
  });

// File size
const stats = fs.statSync(iconFile);
const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
console.log(`\nFILE SIZE: ${sizeMB} MB`);

// Final status
console.log('\n═══════════════════════════════════════');
if (invalidCount === 0 && duplicates === 0 && missingLibs.length === 0) {
  console.log('  STATUS: ✓ ALL CHECKS PASSED');
} else {
  console.log('  STATUS: ✗ ISSUES FOUND');
}
console.log('═══════════════════════════════════════\n');

// Test searches
console.log('SEARCH TESTS:');

const searchTests = [
  { query: 'rocket', minResults: 10 },
  { query: 'arrow', minResults: 100 },
  { query: 'heart', minResults: 20 }
];

searchTests.forEach(test => {
  const results = icons.icons.filter(i => i.name.includes(test.query));
  const status = results.length >= test.minResults ? '✓' : '✗';
  console.log(`  ${status} Search "${test.query}": ${results.length} results (expected ${test.minResults}+)`);
});

console.log('\n✓ Verification complete\n');
