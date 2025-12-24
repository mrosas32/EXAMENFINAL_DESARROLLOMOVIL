module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom',
  
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', {
      tsconfig: {
        jsx: 'react-jsx',
        isolatedModules: true, // Esto elimina los warnings amarillos de ts-jest
      },
    }],
    '^.+\\.(js|jsx|mjs|cjs)$': 'babel-jest',
  },

  transformIgnorePatterns: [
    "node_modules/(?!(@ionic|@stencil|ionicons|@capacitor|@awesome-cordova-plugins|react-router|react-router-dom|@react-router)/)"
  ],

  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$': '<rootDir>/src/tests/__mocks__/fileMock.js',
    
    // 👇 ESTA ES LA LÍNEA NUEVA QUE ARREGLA EL ERROR DE IONICONS 👇
    '^ionicons/components/ion-icon.js$': '<rootDir>/src/tests/__mocks__/fileMock.js',
  },

  setupFilesAfterEnv: ['<rootDir>/src/setupTests.ts'],
};