#!/usr/bin/env node

const fs = require('fs').promises;
const path = require('path');
const { execSync } = require('child_process');

// Configuration for each icon library
const LIBRARIES = {
  lucide: {
    name: 'lucide',
    repo: 'https://github.com/lucide-icons/lucide.git',
    branch: 'main',
    iconPath: 'icons',
    styles: ['regular'],
    filePattern: /\.svg$/,
    parseFileName: (filename) => filename.replace('.svg', ''),
  },
  phosphor: {
    name: 'phosphor',
    repo: 'https://github.com/phosphor-icons/core.git',
    branch: 'main',
    iconPath: 'assets',
    styles: ['regular', 'bold', 'duotone', 'fill', 'light', 'thin'],
    filePattern: /\.svg$/,
    parseFileName: (filename, style) => filename.replace(`-${style}.svg`, '').replace('.svg', ''),
  },
  iconoir: {
    name: 'iconoir',
    repo: 'https://github.com/iconoir-icons/iconoir.git',
    branch: 'main',
    iconPath: 'icons/regular',
    styles: ['regular'],
    filePattern: /\.svg$/,
    parseFileName: (filename) => filename.replace('.svg', ''),
  },
  tabler: {
    name: 'tabler',
    repo: 'https://github.com/tabler/tabler-icons.git',
    branch: 'master',
    iconPath: 'icons',
    styles: ['regular', 'filled'],
    filePattern: /\.svg$/,
    parseFileName: (filename, style) => {
      if (style === 'filled') {
        return filename.replace('-filled.svg', '');
      }
      return filename.replace('.svg', '');
    },
  },
  remix: {
    name: 'remix',
    repo: 'https://github.com/Remix-Design/RemixIcon.git',
    branch: 'master',
    iconPath: 'icons',
    styles: ['regular', 'fill'],
    filePattern: /\.svg$/,
    parseFileName: (filename, style) => {
      const suffix = style === 'fill' ? '-fill' : '-line';
      return filename.replace(`${suffix}.svg`, '').replace('.svg', '');
    },
  },
  heroicons: {
    name: 'heroicons',
    repo: 'https://github.com/tailwindlabs/heroicons.git',
    branch: 'master',
    iconPath: 'optimized',
    styles: ['outline', 'solid', 'mini'],
    filePattern: /\.svg$/,
    parseFileName: (filename) => filename.replace('.svg', ''),
  },
};

// Extract SVG content (everything inside <svg> tags)
function extractSvgContent(svgString) {
  const match = svgString.match(/<svg[^>]*>([\s\S]*?)<\/svg>/);
  if (!match) return '';
  
  let content = match[1].trim();
  
  // Clean up the content
  content = content
    .replace(/\s+/g, ' ')
    .replace(/> </g, '><')
    .trim();
  
  return content;
}

// Recursively get all SVG files from a directory
async function getAllSvgFiles(dir, filePattern) {
  const files = [];
  
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      
      if (entry.isDirectory()) {
        const subFiles = await getAllSvgFiles(fullPath, filePattern);
        files.push(...subFiles);
      } else if (entry.isFile() && filePattern.test(entry.name)) {
        files.push(fullPath);
      }
    }
  } catch (error) {
    // Directory might not exist for some styles
  }
  
  return files;
}

// Process icons for a specific library
async function processLibrary(libKey, config, tempDir) {
  console.log(`\nProcessing ${config.name}...`);
  
  const repoDir = path.join(tempDir, config.name);
  const icons = [];
  
  // Clone repository with shallow clone for speed
  console.log(`  Cloning repository...`);
  try {
    execSync(
      `git clone --depth 1 --branch ${config.branch} ${config.repo} ${repoDir}`,
      { stdio: 'pipe' }
    );
  } catch (error) {
    console.error(`  Failed to clone ${config.name}: ${error.message}`);
    return icons;
  }
  
  // Process each style
  for (const style of config.styles) {
    let iconDir;
    
    // Handle different directory structures
    if (config.name === 'phosphor') {
      iconDir = path.join(repoDir, config.iconPath, style);
    } else if (config.name === 'heroicons') {
      iconDir = path.join(repoDir, config.iconPath, style === 'mini' ? '20/solid' : '24/' + style);
    } else if (config.name === 'tabler' && style === 'filled') {
      iconDir = path.join(repoDir, config.iconPath, 'filled');
    } else {
      iconDir = path.join(repoDir, config.iconPath);
    }
    
    console.log(`  Processing style: ${style}`);
    
    const svgFiles = await getAllSvgFiles(iconDir, config.filePattern);
    console.log(`    Found ${svgFiles.length} icons`);
    
    for (const filePath of svgFiles) {
      try {
        const svgContent = await fs.readFile(filePath, 'utf-8');
        const fileName = path.basename(filePath);
        
        // Skip if wrong style for this library
        if (config.name === 'remix') {
          const isFill = fileName.includes('-fill');
          if ((style === 'fill' && !isFill) || (style === 'regular' && isFill)) {
            continue;
          }
        } else if (config.name === 'tabler') {
          const isFilled = fileName.includes('-filled');
          if ((style === 'filled' && !isFilled) || (style === 'regular' && isFilled)) {
            continue;
          }
        }
        
        const iconName = config.parseFileName(fileName, style);
        const innerSvg = extractSvgContent(svgContent);
        
        if (!innerSvg) {
          console.warn(`    Warning: Could not extract content from ${fileName}`);
          continue;
        }
        
        icons.push({
          id: `${config.name}:${iconName}:${style}`,
          name: iconName,
          library: config.name,
          style: style,
          svgContent: innerSvg
        });
      } catch (error) {
        console.error(`    Error processing ${filePath}: ${error.message}`);
      }
    }
  }
  
  console.log(`  Total icons extracted: ${icons.length}`);
  return icons;
}

// Main execution
async function main() {
  console.log('Icon Library Importer');
  console.log('====================\n');
  
  const tempDir = path.join(__dirname, '.temp-repos');
  const outputFile = path.join(__dirname, 'icons-complete.json');
  
  // Create temp directory
  await fs.mkdir(tempDir, { recursive: true });
  
  const allIcons = [];
  
  try {
    // Process each library
    for (const [key, config] of Object.entries(LIBRARIES)) {
      const icons = await processLibrary(key, config, tempDir);
      allIcons.push(...icons);
    }
    
    // Create output JSON
    const output = {
      version: '1.0.0',
      generated: new Date().toISOString(),
      totalIcons: allIcons.length,
      libraries: Object.keys(LIBRARIES),
      icons: allIcons
    };
    
    // Write output file
    console.log('\n====================');
    console.log(`Writing ${allIcons.length} icons to ${outputFile}...`);
    await fs.writeFile(outputFile, JSON.stringify(output, null, 2));
    console.log('Done!');
    
    // Print summary
    console.log('\nSummary by library:');
    const summary = {};
    allIcons.forEach(icon => {
      summary[icon.library] = (summary[icon.library] || 0) + 1;
    });
    Object.entries(summary).forEach(([lib, count]) => {
      console.log(`  ${lib}: ${count} icons`);
    });
    
  } finally {
    // Cleanup temp directory
    console.log('\nCleaning up...');
    try {
      await fs.rm(tempDir, { recursive: true, force: true });
    } catch (error) {
      console.warn(`Warning: Could not remove temp directory: ${error.message}`);
    }
  }
}

// Run the script
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
