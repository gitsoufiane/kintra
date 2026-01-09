/**
 * This file runs BEFORE jest-expo setup to mock modules that cause issues
 */

// Mock the expo winter ImportMetaRegistry which uses import.meta
jest.mock("expo/src/winter/ImportMetaRegistry", () => ({
  ImportMetaRegistry: {
    url: "http://localhost:8081",
  },
}));

// Mock getBundleUrl to avoid issues
jest.mock("expo/src/utils/getBundleUrl", () => ({
  getBundleUrl: () => "http://localhost:8081",
}));

// Mock @ungap/structured-clone which has import issues in jest
jest.mock("@ungap/structured-clone", () => ({
  default: (value) => JSON.parse(JSON.stringify(value)),
  __esModule: true,
}));
