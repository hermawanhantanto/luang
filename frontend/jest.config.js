module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/test/**/*.(spec|test).(ts|tsx)'],
  setupFilesAfterEnv: ['<rootDir>/test/helpers/jest-setup.ts'],
  moduleNameMapper: {
    '\\.css$': '<rootDir>/test/helpers/mock-css.ts',
    '^@/assets/(.*)$': '<rootDir>/assets/$1',
    '^@/modules/(.*)$': '<rootDir>/modules/$1',
    '^@/(.*)$': '<rootDir>/src/$1',
    '^phosphor-react-native$': '<rootDir>/test/helpers/mock-phosphor.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|standard-navigation|@sentry/react-native|native-base|react-native-svg|phosphor-react-native|nativewind|react-native-css-interop|zustand|@tanstack/react-query)',
  ],
};
