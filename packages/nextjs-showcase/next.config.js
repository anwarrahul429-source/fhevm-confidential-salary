/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@fhevm-sdk'],
  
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
        fs: false,
        net: false,
        tls: false,
      };
    }
    
    // Handle porto module resolution issue
    config.resolve.alias = {
      ...config.resolve.alias,
      'porto': false,
    };
    
    config.ignoreWarnings = [
      { module: /@metamask\/sdk/ },
      { module: /@react-native-async-storage/ },
      { module: /pino-pretty/ },
      { module: /@wagmi\/connectors/ },
      { module: /porto/ },
    ];
    
    // Externalize porto to prevent build errors
    config.externals = config.externals || [];
    if (Array.isArray(config.externals)) {
      config.externals.push('porto');
    }
    
    return config;
  },
}

module.exports = nextConfig
