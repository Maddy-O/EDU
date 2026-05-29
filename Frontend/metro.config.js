const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Allow .db files to be bundled as binary assets (for the bundled mcq.db)
config.resolver.assetExts.push('db', 'wasm');

module.exports = withNativeWind(config, { input: './global.css' });
