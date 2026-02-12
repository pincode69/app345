const linkAssets = require('@react-native-community/cli-link-assets');

module.exports = {
  // ... other configurations
  commands: [linkAssets.commands.linkAssets],
  assets: ['./assets/fonts'],
};