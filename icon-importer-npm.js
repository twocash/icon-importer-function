#!/usr/bin/env node

const fs = require('fs').promises;
const path = require('path');

// Extract SVG content (everything inside <svg> tags)
function extractSvgContent(svgString) {
  const match = svgString.match(/<svg[^>]*>([\s\S]*?)<\/svg>/);
  if (!match) return '';
  
  let content = match[1].trim();
  content = content
    .replace(/\s+/g, ' ')
    .replace(/> </g, '><')
    .trim();
  
  return content;
}

// Recursively get all SVG files
async function getAllSvgFiles(dir, extensions = ['.svg']) {
  const files = [];
  
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      
      if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
        const subFiles = await getAllSvgFiles(fullPath, extensions);
        files.push(...subFiles);
      } else if (entry.isFile() && extensions.some(ext => entry.name.endsWith(ext))) {
        files.push(fullPath);
      }
    }
  } catch (error) {
    // Directory might not exist
  }
  
  return files;
}

// Process Lucide icons
async function processLucide() {
  console.log('\nProcessing Lucide...');
  const icons = [];
  const basePath = path.join(__dirname, 'node_modules', 'lucide-static', 'icons');
  
  try {
    const files = await getAllSvgFiles(basePath);
    console.log(`  Found ${files.length} icons`);
    
    for (const filePath of files) {
      const svgContent = await fs.readFile(filePath, 'utf-8');
      const fileName = path.basename(filePath, '.svg');
      const innerSvg = extractSvgContent(svgContent);
      
      if (innerSvg) {
        icons.push({
          id: `lucide:${fileName}:regular`,
          name: fileName,
          library: 'lucide',
          style: 'regular',
          svgContent: innerSvg
        });
      }
    }
  } catch (error) {
    console.error(`  Error: ${error.message}`);
  }
  
  console.log(`  Extracted: ${icons.length} icons`);
  return icons;
}

// Process Phosphor icons
async function processPhosphor() {
  console.log('\nProcessing Phosphor...');
  const icons = [];
  const styles = ['regular', 'bold', 'duotone', 'fill', 'light', 'thin'];
  
  for (const style of styles) {
    const basePath = path.join(__dirname, 'node_modules', '@phosphor-icons/core', 'assets', style);
    
    try {
      const files = await getAllSvgFiles(basePath);
      console.log(`  Found ${files.length} ${style} icons`);
      
      for (const filePath of files) {
        const svgContent = await fs.readFile(filePath, 'utf-8');
        const fileName = path.basename(filePath, '.svg');
        const iconName = fileName.replace(`-${style}`, '');
        const innerSvg = extractSvgContent(svgContent);
        
        if (innerSvg) {
          icons.push({
            id: `phosphor:${iconName}:${style}`,
            name: iconName,
            library: 'phosphor',
            style: style,
            svgContent: innerSvg
          });
        }
      }
    } catch (error) {
      console.error(`  Error processing ${style}: ${error.message}`);
    }
  }
  
  console.log(`  Extracted: ${icons.length} icons`);
  return icons;
}

// Process Iconoir icons
async function processIconoir() {
  console.log('\nProcessing Iconoir...');
  const icons = [];
  const styles = ['regular', 'solid'];
  
  for (const style of styles) {
    const basePath = path.join(__dirname, 'node_modules', 'iconoir', 'icons', style);
    
    try {
      const entries = await fs.readdir(basePath);
      const files = entries
        .filter(f => f.endsWith('.svg'))
        .map(f => path.join(basePath, f));
      
      console.log(`  Found ${files.length} ${style} icons`);
      
      for (const filePath of files) {
        const svgContent = await fs.readFile(filePath, 'utf-8');
        const fileName = path.basename(filePath, '.svg');
        const innerSvg = extractSvgContent(svgContent);
        
        if (innerSvg) {
          icons.push({
            id: `iconoir:${fileName}:${style}`,
            name: fileName,
            library: 'iconoir',
            style: style,
            svgContent: innerSvg
          });
        }
      }
    } catch (error) {
      console.error(`  Error processing ${style}: ${error.message}`);
    }
  }
  
  console.log(`  Extracted: ${icons.length} icons`);
  return icons;
}

// Process Tabler icons
async function processTabler() {
  console.log('\nProcessing Tabler...');
  const icons = [];
  
  // Outline icons
  const outlinePath = path.join(__dirname, 'node_modules', '@tabler/icons', 'icons', 'outline');
  try {
    const entries = await fs.readdir(outlinePath);
    const files = entries
      .filter(f => f.endsWith('.svg'))
      .map(f => path.join(outlinePath, f));
    
    console.log(`  Found ${files.length} outline icons`);
    
    for (const filePath of files) {
      const svgContent = await fs.readFile(filePath, 'utf-8');
      const fileName = path.basename(filePath, '.svg');
      const innerSvg = extractSvgContent(svgContent);
      
      if (innerSvg) {
        icons.push({
          id: `tabler:${fileName}:regular`,
          name: fileName,
          library: 'tabler',
          style: 'regular',
          svgContent: innerSvg
        });
      }
    }
  } catch (error) {
    console.error(`  Error processing outline: ${error.message}`);
  }
  
  // Filled icons
  const filledPath = path.join(__dirname, 'node_modules', '@tabler/icons', 'icons', 'filled');
  try {
    const entries = await fs.readdir(filledPath);
    const files = entries
      .filter(f => f.endsWith('.svg'))
      .map(f => path.join(filledPath, f));
    
    console.log(`  Found ${files.length} filled icons`);
    
    for (const filePath of files) {
      const svgContent = await fs.readFile(filePath, 'utf-8');
      const fileName = path.basename(filePath, '.svg');
      const innerSvg = extractSvgContent(svgContent);
      
      if (innerSvg) {
        icons.push({
          id: `tabler:${fileName}:filled`,
          name: fileName,
          library: 'tabler',
          style: 'filled',
          svgContent: innerSvg
        });
      }
    }
  } catch (error) {
    console.error(`  Error processing filled: ${error.message}`);
  }
  
  console.log(`  Extracted: ${icons.length} icons`);
  return icons;
}

// Process Remix icons
async function processRemix() {
  console.log('\nProcessing Remix Icon...');
  const icons = [];
  const basePath = path.join(__dirname, 'node_modules', 'remixicon', 'icons');
  
  try {
    const files = await getAllSvgFiles(basePath);
    console.log(`  Found ${files.length} icons`);
    
    for (const filePath of files) {
      const svgContent = await fs.readFile(filePath, 'utf-8');
      const fileName = path.basename(filePath, '.svg');
      
      let style = 'regular';
      let iconName = fileName;
      
      if (fileName.endsWith('-fill')) {
        style = 'fill';
        iconName = fileName.replace('-fill', '');
      } else if (fileName.endsWith('-line')) {
        style = 'regular';
        iconName = fileName.replace('-line', '');
      }
      
      const innerSvg = extractSvgContent(svgContent);
      
      if (innerSvg) {
        icons.push({
          id: `remix:${iconName}:${style}`,
          name: iconName,
          library: 'remix',
          style: style,
          svgContent: innerSvg
        });
      }
    }
  } catch (error) {
    console.error(`  Error: ${error.message}`);
  }
  
  console.log(`  Extracted: ${icons.length} icons`);
  return icons;
}

// Process Heroicons
async function processHeroicons() {
  console.log('\nProcessing Heroicons...');
  const icons = [];
  const styles = [
    { name: 'outline', path: '24/outline' },
    { name: 'solid', path: '24/solid' },
    { name: 'mini', path: '20/solid' }
  ];
  
  for (const style of styles) {
    const basePath = path.join(__dirname, 'node_modules', 'heroicons', style.path);
    
    try {
      const files = await getAllSvgFiles(basePath);
      console.log(`  Found ${files.length} ${style.name} icons`);
      
      for (const filePath of files) {
        const svgContent = await fs.readFile(filePath, 'utf-8');
        const fileName = path.basename(filePath, '.svg');
        const innerSvg = extractSvgContent(svgContent);
        
        if (innerSvg) {
          icons.push({
            id: `heroicons:${fileName}:${style.name}`,
            name: fileName,
            library: 'heroicons',
            style: style.name,
            svgContent: innerSvg
          });
        }
      }
    } catch (error) {
      console.error(`  Error processing ${style.name}: ${error.message}`);
    }
  }
  
  console.log(`  Extracted: ${icons.length} icons`);
  return icons;
}

// Main execution
async function main() {
  console.log('Icon Library Importer (NPM Version)');
  console.log('====================================\n');
  console.log('Make sure you have run: npm install\n');
  
  const allIcons = [];
  
  // Process each library
  const processors = [
    processLucide,
    processPhosphor,
    processIconoir,
    processTabler,
    processRemix,
    processHeroicons
  ];
  
  for (const processor of processors) {
    try {
      const icons = await processor();
      allIcons.push(...icons);
    } catch (error) {
      console.error(`Error: ${error.message}`);
    }
  }
  
  // Create output
  const output = {
    version: '1.0.0',
    generated: new Date().toISOString(),
    totalIcons: allIcons.length,
    libraries: ['lucide', 'phosphor', 'iconoir', 'tabler', 'remix', 'heroicons'],
    icons: allIcons
  };
  
  const outputFile = path.join(__dirname, 'icons-complete.json');
  
  console.log('\n====================================');
  console.log(`Writing ${allIcons.length} icons to icons-complete.json...`);
  await fs.writeFile(outputFile, JSON.stringify(output, null, 2));
  console.log('Done!');
  
  // Summary
  console.log('\nSummary by library:');
  const summary = {};
  allIcons.forEach(icon => {
    summary[icon.library] = (summary[icon.library] || 0) + 1;
  });
  Object.entries(summary)
    .sort((a, b) => b[1] - a[1])
    .forEach(([lib, count]) => {
      console.log(`  ${lib.padEnd(12)} ${count.toLocaleString()} icons`);
    });
  
  console.log(`\nTotal:         ${allIcons.length.toLocaleString()} icons`);
  
  // File size
  const stats = await fs.stat(outputFile);
  const sizeMB = (stats.size / 1024 / 1024).toFixed(2);
  console.log(`File size:     ${sizeMB} MB`);
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
