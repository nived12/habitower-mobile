const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Enable package exports resolution so Metro reads the "exports" field
// in package.json instead of falling back to "main".
config.resolver.unstable_enablePackageExports = true;

// Tell Metro to prefer react-native / browser builds over Node.js builds.
// This makes axios resolve to dist/browser/axios.cjs (via its "react-native"
// export condition) instead of dist/node/axios.cjs which needs Node's crypto.
config.resolver.unstable_conditionNames = [
    'react-native',
    'browser',
    'require',
];

module.exports = withNativeWind(config, { input: './src/global.css' });
