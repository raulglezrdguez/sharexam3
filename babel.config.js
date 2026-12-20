module.exports = {
  presets: ["module:@react-native/babel-preset", "module:nativewind/babel"],
  plugins: [
    "@babel/plugin-proposal-export-namespace-from",
    // "react-native-reanimated/plugin", // Must be last if present
  ],
};
