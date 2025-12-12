# 🔐 Confidential Salary

> A privacy-preserving salary storage application built with FHEVM v0.9

Store your salary information confidentially on the blockchain. Only you can decrypt and view your salary using your wallet signature.

## 🌟 Features

- **Fully Encrypted Storage**: Your salary is encrypted using FHEVM before being stored on-chain
- **Complete Privacy**: Nobody can see your actual salary - not even blockchain explorers
- **User-Controlled Decryption**: Only you can decrypt your salary using your wallet signature
- **Sepolia Testnet**: Deployed and tested on Ethereum Sepolia testnet
- **Beautiful UI**: Clean, modern interface built with Next.js and Tailwind CSS

## 🎯 Live Demo

**Contract Address (Sepolia)**: `0x36A4cec308D66ce36e2B76ce0700f70A6Cc7D1B6`

[View on Sepolia Etherscan](https://sepolia.etherscan.io/address/0x36A4cec308D66ce36e2B76ce0700f70A6Cc7D1B6)

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- MetaMask or compatible Web3 wallet
- Sepolia testnet ETH

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/confidential-salary.git
cd confidential-salary

# Install dependencies
pnpm install
```

### Run Locally

```bash
# Navigate to the Next.js showcase
cd packages/nextjs-showcase

# Start the development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📖 How It Works

### 1. **Connect Wallet**
Connect your MetaMask or compatible wallet to the application.

### 2. **Submit Encrypted Salary**
- Enter your salary amount
- The application encrypts it using FHEVM before submission
- The encrypted value is stored on the Sepolia blockchain
- Nobody can see the actual amount

### 3. **Decrypt and View**
- Click the decrypt button
- Sign a message with your wallet
- The application decrypts your salary using FHEVM's `userDecrypt` function
- Your salary is displayed only to you

## 🏗️ Architecture

### Smart Contract

**Contract**: `ConfidentialSalary.sol`

```solidity
- submitSalary(encryptedSalary, proof): Submit encrypted salary
- getMySalary(): Get encrypted salary handle
- getMySubmissionTime(): Get submission timestamp
- hasUserSubmitted(address): Check if user has submitted
```

Built with:
- FHEVM v0.9
- Solidity 0.8.24
- Zama's Fully Homomorphic Encryption

### Frontend

Built with:
- **Framework**: Next.js 15 + React 19
- **Styling**: Tailwind CSS
- **Web3**: Ethers.js v6
- **FHEVM SDK**: Zama Relayer SDK 0.3.0-5

## 🔒 Privacy & Security

### How Your Data is Protected

1. **Client-Side Encryption**: Your salary is encrypted in your browser before being sent to the blockchain
2. **Zero-Knowledge Proofs**: Cryptographic proofs ensure data integrity without revealing content
3. **On-Chain Encryption**: Data remains encrypted on the blockchain - never in plaintext
4. **User-Controlled Decryption**: Only you can decrypt using your wallet signature
5. **No Backend**: All encryption/decryption happens client-side

### What Can Be Seen

- ✅ Transaction hash and gas costs
- ✅ Your wallet address
- ✅ Timestamp of submission
- ❌ Your actual salary amount (fully encrypted)

## 🛠️ Development

### Project Structure

```
confidential-salary/
├── packages/
│   ├── hardhat/                 # Smart contracts
│   │   ├── contracts/
│   │   │   └── ConfidentialSalary.sol
│   │   └── deploy/
│   │       └── deploy-salary.ts
│   └── nextjs-showcase/         # Frontend application
│       ├── app/
│       │   ├── layout.tsx
│       │   └── page.tsx
│       ├── next.config.js
│       └── vercel.json
```

### Smart Contract Development

```bash
cd packages/hardhat

# Compile contracts
pnpm hardhat compile

# Deploy to Sepolia
pnpm hardhat deploy --network sepolia --tags ConfidentialSalary

# Verify on Etherscan
pnpm hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

### Frontend Development

```bash
cd packages/nextjs-showcase

# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build
```

## 🧪 Testing

The application has been tested with:
- ✅ MetaMask wallet
- ✅ Encryption/decryption flow
- ✅ Sepolia testnet deployment
- ✅ FHEVM v0.9 compatibility
- ✅ Cross-browser compatibility

## 📝 FHEVM Configuration

The application uses the following FHEVM v0.9 system contracts on Sepolia:

```typescript
{
  chainId: 11155111,
  aclContractAddress: '0xf0Ffdc93b7E186bC2f8CB3dAA75D86d1930A433D',
  kmsContractAddress: '0xbE0E383937d564D7FF0BC3b46c51f0bF8d5C311A',
  inputVerifierContractAddress: '0xBBC1fFCdc7C316aAAd72E807D9b0272BE8F84DA0',
  verifyingContractAddressDecryption: '0x5D8BD78e2ea6bbE41f26dFe9fdaEAa349e077478',
  verifyingContractAddressInputVerification: '0x483b9dE06E4E4C7D35CCf5837A1668487406D955',
  gatewayChainId: 10901,
  relayerUrl: 'https://relayer.testnet.zama.org',
}
```

## 🔄 Workflow

```
User Input → FHEVM Encryption → Submit to Blockchain → Store Encrypted
                                                              ↓
User Wallet Signature ← Request Permission ← Click Decrypt ←
       ↓
Decrypt with FHEVM → Display Salary to User
```

## 🌐 Deployment

### Vercel Deployment (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Set root directory to `packages/nextjs-showcase`
4. Deploy!

### Environment Variables

The contract address is hardcoded in the frontend for simplicity. For production, use environment variables:

```bash
NEXT_PUBLIC_CONTRACT_ADDRESS=0x36A4cec308D66ce36e2B76ce0700f70A6Cc7D1B6
NEXT_PUBLIC_CHAIN_ID=11155111
```

## ⚠️ Important Notes

### Decryption Timing

- After submitting salary, wait **10 seconds** before decrypting
- This allows blockchain permissions to sync with the relayer
- Decryption typically takes **30-60 seconds** (normal behavior)

### Browser Compatibility

- Works best in modern browsers (Chrome, Firefox, Edge)
- Ensure cookies and JavaScript are enabled
- Clear cache if experiencing issues

## 🤝 Contributing

This is a demonstration project built with FHEVM v0.9. Feel free to fork and extend!

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- [Zama](https://www.zama.ai/) for FHEVM technology
- FHEVM v0.9 documentation and examples
- The Ethereum and Web3 community

## 📞 Support

For issues or questions:
- Check the [FHEVM documentation](https://docs.zama.org/fhevm)
- Open an issue on GitHub
- Ensure you have Sepolia testnet ETH

---

**Built with ❤️ using FHEVM v0.9**

*Making blockchain truly private, one salary at a time.* 🚀
