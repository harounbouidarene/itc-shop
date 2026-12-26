// WHY: withNativeWind runs Tailwind over global.css at bundle time and feeds the generated styles to the app.
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: './global.css' });