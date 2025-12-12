/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@fhevm-sdk'],
  
  // Use empty turbopack config to silence the warning
  turbopack: {},
  
  // CORS headers for FHEVM WebAssembly
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Cross-Origin-Opener-Policy',
            value: 'same-origin',
          },
          {
            key: 'Cross-Origin-Embedder-Policy',
            value: 'credentialless',
          },
        ],
      },
    ];
  },
  
  // Webpack configuration for MetaMask SDK and Wagmi
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        '@react-native-async-storage/async-storage': false,
        'pino-pretty': false,
        'porto': false,
        '@metamask/sdk': false,
        '@safe-global/safe-apps-sdk': false,
        '@safe-global/safe-apps-provider': false,
        fs: false,
        net: false,
        tls: false,
      };
    }
    
    // Handle module resolution issues
    config.resolve.alias = {
      ...config.resolve.alias,
      'porto': false,
      '@metamask/sdk': false,
      '@safe-global/safe-apps-sdk': false,
      '@safe-global/safe-apps-provider': false,
    };
    
    config.ignoreWarnings = [
      { module: /@metamask\/sdk/ },
      { module: /@react-native-async-storage/ },
      { module: /pino-pretty/ },
      { module: /@wagmi\/connectors/ },
      { module: /porto/ },
      { module: /@safe-global/ },
    ];
    
    return config;
  },
}

module.exports = nextConfig
