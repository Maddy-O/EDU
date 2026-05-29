module.exports = function (api) {
  const platform = api.caller((caller) => caller?.platform);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind', unstable_transformImportMeta: true }],
    ],
    plugins: platform !== 'web' ? ['react-native-worklets/plugin'] : [],
  };
};
