// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // Build scripts run in Node.
    files: ['scripts/**/*.js', 'content-src/**/*.js'],
    languageOptions: { globals: { __dirname: 'readonly', require: 'readonly', module: 'writable', process: 'readonly', console: 'readonly' } },
  },
  {
    rules: {
      // Apostrophes in <Text> are fine in React Native.
      'react/no-unescaped-entities': 'off',
      'react/display-name': 'off',
      // React Compiler advisories; reanimated shared values and the store's ref pattern trip these.
      'react-hooks/immutability': 'warn',
      'react-hooks/refs': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'import/namespace': 'warn',
    },
  },
]);
