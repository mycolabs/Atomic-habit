/**
 * Script to remove console.log statements in production builds
 * Run this as a build step: node scripts/remove-console-logs.js
 * 
 * Note: This is a simple script. For production, consider using
 * babel-plugin-transform-remove-console or similar.
 */

const fs = require('fs');
const path = require('path');

function removeConsoleLogs(dir) {
  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      // Skip node_modules and .next
      if (file !== 'node_modules' && file !== '.next' && file !== '.git') {
        removeConsoleLogs(filePath);
      }
    } else if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.js')) {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Remove console.log, console.debug, console.info (keep console.error, console.warn)
      content = content.replace(/console\.(log|debug|info)\([^)]*\);?/g, '');
      
      fs.writeFileSync(filePath, content, 'utf8');
    }
  });
}

if (process.env.NODE_ENV === 'production') {
  console.log('Removing console.log statements...');
  removeConsoleLogs(path.join(__dirname, '..'));
  console.log('Done!');
} else {
  console.log('Skipping console.log removal (not in production mode)');
}

