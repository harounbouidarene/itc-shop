// WHY: NativeWind v4 is a Babel preset + Metro wrapper. `jsxImportSource: "nativewind"` makes every
// <View className="..."> go through NativeWind's JSX runtime, which converts classes into style props.
// NOTE: you do NOT add the Reanimated/worklets plugin by hand. From Expo SDK 54, `babel-preset-expo`
// detects react-native-worklets and appends its plugin LAST (it must always be last). Adding it twice breaks builds.
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
  };
};
