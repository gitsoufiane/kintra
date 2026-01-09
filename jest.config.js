/** @type {import('jest').Config} */
module.exports = {
  preset: "jest-expo/ios",
  setupFiles: [
    "<rootDir>/__tests__/presetup.js",
    "<rootDir>/node_modules/react-native/jest/setup.js",
    "<rootDir>/node_modules/jest-expo/src/preset/setup.js",
  ],
  setupFilesAfterEnv: ["<rootDir>/__tests__/setup.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
  testPathIgnorePatterns: ["<rootDir>/node_modules/", "<rootDir>/.expo/"],
  collectCoverageFrom: [
    "lib/**/*.{ts,tsx}",
    "hooks/**/*.{ts,tsx}",
    "components/**/*.{ts,tsx}",
    "app/**/*.{ts,tsx}",
    "!**/*.d.ts",
    "!**/node_modules/**",
  ],
  testMatch: ["**/__tests__/**/*.test.{ts,tsx}"],
};
