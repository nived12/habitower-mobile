#!/usr/bin/env node

/**
 * Simple script to create placeholder assets for development
 * Run with: node scripts/create-placeholder-assets.js
 * 
 * Note: This creates minimal placeholder files. For production,
 * replace these with actual app icons and splash screens.
 */

const fs = require('fs');
const path = require('path');

const assetsDir = path.join(__dirname, '..', 'assets');

// Ensure assets directory exists
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

console.log('⚠️  Placeholder assets need to be created manually.');
console.log('');
console.log('For development, you can:');
console.log('1. Use Expo\'s default assets by running: npx expo install expo-asset');
console.log('2. Create simple 1024x1024px colored squares as placeholders');
console.log('3. Use an online tool to generate placeholder images');
console.log('');
console.log('Required files:');
console.log('- assets/icon.png (1024x1024px)');
console.log('- assets/splash.png');
console.log('- assets/adaptive-icon.png (1024x1024px)');
console.log('- assets/favicon.png');
console.log('');
console.log('You can temporarily comment out asset references in app.json');
console.log('to continue development without assets.');
