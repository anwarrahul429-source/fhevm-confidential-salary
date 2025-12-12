'use client';

import { useState, useEffect, useRef } from 'react';
import { useAccount, useWalletClient } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { BrowserProvider, Contract } from 'ethers';
import { getWalletProvider } from '../utils/wallet';

// FHEVM Configuration
const FHEVM_CONFIG = {
  chainId: 11155111, // Sepolia
  aclContractAddress: '0xf0Ffdc93b7E186bC2f8CB3dAA75D86d1930A433D',
  kmsContractAddress: '0xbE0E383937d564D7FF0BC3b46c51f0bF8d5C311A',
  inputVerifierContractAddress: '0xBBC1fFCdc7C316aAAd72E807D9b0272BE8F84DA0',
  verifyingContractAddressDecryption: '0x5D8BD78e2ea6bbE41f26dFe9fdaEAa349e077478',
  verifyingContractAddressInputVerification: '0x483b9dE06E4E4C7D35CCf5837A1668487406D955',
  gatewayChainId: 10901,
  relayerUrl: 'https://relayer.testnet.zama.org',
};

const CONTRACT_ADDRESS = '0x36A4cec308D66ce36e2B76ce0700f70A6Cc7D1B6';
const CONTRACT_ABI = [
  'function submitSalary(bytes32 encryptedSalary, bytes proof) external',
  'function getMySalary() external view returns (bytes32)',
  'function getMySubmissionTime() external view returns (uint256)',
  'function hasUserSubmitted(address user) external view returns (bool)',
];

export default function Home() {
  const { isConnected, address, connector } = useAccount();
  const { data: walletClient } = useWalletClient();
  
  const [fhevmInstance, setFhevmInstance] = useState<any>(null);
  const [isInitializing, setIsInitializing] = useState(false);
  const [salary, setSalary] = useState<string>('');
  const [decryptedSalary, setDecryptedSalary] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [canDecrypt, setCanDecrypt] = useState(false);
  const [status, setStatus] = useState('');

  // Prevent duplicate initialization
  const isInitializingRef = useRef(false);

  // Initialize FHEVM when wallet connects
  useEffect(() => {
    if (!isConnected || !walletClient || isInitializingRef.current || fhevmInstance) {
      return;
    }

    const initFhevm = async () => {
      isInitializingRef.current = true;
      setIsInitializing(true);
      setStatus('Initializing FHEVM...');

      try {
        if (!(window as any).relayerSDK) {
          throw new Error('Relayer SDK not loaded');
        }

        // Initialize SDK first
        await (window as any).relayerSDK.initSDK();

        // Get provider with fallback
        let provider = getWalletProvider();
        
        if (!provider && connector) {
          provider = await connector.getProvider();
        }
        
        if (!provider) {
          throw new Error('No wallet provider found');
        }

        // Create FHEVM instance
        const instance = await (window as any).relayerSDK.createInstance({
          ...FHEVM_CONFIG,
          network: provider,
        });

        setFhevmInstance(instance);
        setStatus('');
        console.log('✅ FHEVM initialized successfully');
        
        // Check if user has submitted
        const browserProvider = new BrowserProvider(provider);
        const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, browserProvider);
        const submitted = await contract.hasUserSubmitted(address);
        setHasSubmitted(submitted);
        
      } catch (e: any) {
        console.error('❌ FHEVM init failed:', e);
        setStatus(`FHEVM init error: ${e.message}`);
        isInitializingRef.current = false;
      } finally {
        setIsInitializing(false);
      }
    };

    initFhevm();
  }, [isConnected, walletClient, address, connector, fhevmInstance]);

  // Submit Salary
  const handleSubmit = async () => {
    if (!fhevmInstance || !salary || !walletClient || !address) {
      alert('Please enter a salary amount');
      return;
    }

    setIsSubmitting(true);
    setStatus('Encrypting salary...');

    try {
      const salaryNumber = parseInt(salary);
      if (isNaN(salaryNumber) || salaryNumber <= 0) {
        throw new Error('Please enter a valid salary amount');
      }

      // Encrypt the salary
      const input = fhevmInstance.createEncryptedInput(CONTRACT_ADDRESS, address);
      input.add32(salaryNumber);
      const encryptedInput = await input.encrypt();

      setStatus('Submitting to blockchain...');

      // Get signer
      const provider = new BrowserProvider(walletClient as any);
      const signer = await provider.getSigner();
      const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      const tx = await contract.submitSalary(
        encryptedInput.handles[0],
        encryptedInput.inputProof
      );

      setStatus('Waiting for confirmation...');
      await tx.wait();

      setStatus('✅ Salary submitted successfully!');
      setHasSubmitted(true);
      
      // Start countdown
      setCountdown(10);
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setCanDecrypt(true);
            setStatus('✅ Ready to decrypt! Click the decrypt button.');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

    } catch (error: any) {
      console.error('Error submitting:', error);
      setStatus(`❌ Error: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Decrypt Salary
  const handleDecrypt = async () => {
    if (!fhevmInstance || !walletClient || !address) return;

    setIsDecrypting(true);
    setStatus('Preparing decryption...');

    try {
      // Wait a bit for permission sync
      await new Promise(resolve => setTimeout(resolve, 3000));

      const provider = new BrowserProvider(walletClient as any);
      const signer = await provider.getSigner();
      const contract = new Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      setStatus('Fetching encrypted salary...');
      const encryptedHandle = await contract.getMySalary();

      setStatus('Requesting signature...');
      const keypair = fhevmInstance.generateKeypair();
      
      const handleContractPairs = [
        { handle: encryptedHandle, contractAddress: CONTRACT_ADDRESS }
      ];
      const startTimeStamp = Math.floor(Date.now() / 1000).toString();
      const durationDays = "10";
      const contractAddresses = [CONTRACT_ADDRESS];
      
      const eip712 = fhevmInstance.createEIP712(
        keypair.publicKey,
        contractAddresses,
        startTimeStamp,
        durationDays
      );
      
      const typesWithoutDomain = { ...eip712.types };
      delete typesWithoutDomain.EIP712Domain;
      
      const signature = await signer.signTypedData(
        eip712.domain,
        typesWithoutDomain,
        eip712.message
      );

      setStatus('Decrypting... (this may take 30-60 seconds)');
      
      const decryptedResults = await fhevmInstance.userDecrypt(
        handleContractPairs,
        keypair.privateKey,
        keypair.publicKey,
        signature.replace("0x", ""),
        contractAddresses,
        address,
        startTimeStamp,
        durationDays
      );
      
      const decryptedValue = decryptedResults[encryptedHandle];
      setDecryptedSalary(decryptedValue);
      setStatus('✅ Salary decrypted successfully!');

    } catch (error: any) {
      console.error('Error decrypting:', error);
      setStatus(`❌ Decryption error: ${error.message}`);
    } finally {
      setIsDecrypting(false);
    }
  };

  // Reset function
  const handleReset = () => {
    setDecryptedSalary(null);
    setHasSubmitted(false);
    setCanDecrypt(false);
    setSalary('');
    setCountdown(0);
    setStatus('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-gray-900 mb-2">
            🔐 Confidential Salary
          </h1>
          <p className="text-lg text-gray-600">
            Store your salary privately on-chain using FHEVM encryption
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          {!isConnected ? (
            // Connect Wallet State
            <div className="text-center">
              <div className="mb-6">
                <svg className="w-20 h-20 mx-auto text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Connect Your Wallet
              </h2>
              <p className="text-gray-600 mb-6">
                Connect your wallet to start storing your salary confidentially
              </p>
              <div className="flex justify-center">
                <ConnectButton />
              </div>
            </div>
          ) : isInitializing ? (
            // Initializing State
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Initializing FHEVM...</p>
            </div>
          ) : (
            // Connected State
            <div>
              <div className="mb-6 flex items-center justify-between">
                <ConnectButton />
              </div>

              {decryptedSalary === null && (
                // Submit Salary Form
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Salary Amount (USD)
                  </label>
                  <div className="relative mb-4">
                    <span className="absolute left-4 top-3 text-gray-500 text-xl">$</span>
                    <input
                      type="number"
                      value={salary}
                      onChange={(e) => setSalary(e.target.value)}
                      placeholder="50000"
                      disabled={isSubmitting}
                      className="w-full pl-10 pr-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition disabled:bg-gray-100"
                    />
                  </div>

                  {countdown > 0 && (
                    <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <svg className="w-5 h-5 text-yellow-600 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span className="text-sm text-yellow-800">
                          ⏳ Syncing permissions... Please wait {countdown} seconds
                        </span>
                      </div>
                    </div>
                  )}

                  {!canDecrypt ? (
                    <button
                      onClick={handleSubmit}
                      disabled={isSubmitting || !salary || !fhevmInstance}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? '🔄 Submitting...' : '🔒 Submit Encrypted Salary'}
                    </button>
                  ) : (
                    <button
                      onClick={handleDecrypt}
                      disabled={isDecrypting}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200 disabled:bg-gray-400"
                    >
                      {isDecrypting ? '🔄 Decrypting...' : '🔓 Decrypt My Salary'}
                    </button>
                  )}
                </div>
              )}

              {/* Decrypted Result */}
              {decryptedSalary !== null && (
                <div className="space-y-4">
                  <div className="p-6 bg-green-50 border-2 border-green-500 rounded-lg">
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-2">Your Decrypted Salary</p>
                      <p className="text-4xl font-bold text-green-700">
                        ${decryptedSalary.toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        ✅ Successfully decrypted from blockchain
                      </p>
                    </div>
                  </div>
                  
                  {/* Reset Button */}
                  <button
                    onClick={handleReset}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition duration-200"
                  >
                    🔄 Submit New Salary
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Status Message */}
        {status && (
          <div className={`p-4 rounded-lg ${
            status.includes('❌') ? 'bg-red-50 text-red-700' : 
            status.includes('✅') ? 'bg-green-50 text-green-700' : 
            'bg-blue-50 text-blue-700'
          }`}>
            <p className="text-sm text-center">{status}</p>
          </div>
        )}

        {/* Multi-Wallet Notice */}
        <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div className="text-sm text-amber-900">
              <p className="font-semibold mb-1">⚠️ Multi-Wallet Notice</p>
              <p className="text-xs text-amber-800 leading-relaxed">
                If you encounter FHEVM initialization issues, try using <strong>incognito mode</strong> or 
                a <strong>fresh browser</strong> to avoid multi-wallet extension conflicts.
              </p>
            </div>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-4 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            <div className="text-sm text-indigo-900">
              <p className="font-semibold mb-1">How it works:</p>
              <ul className="list-disc list-inside space-y-1 text-indigo-800">
                <li>Your salary is encrypted using FHEVM before being stored on-chain</li>
                <li>Nobody can see your actual salary - it's fully confidential</li>
                <li>Only you can decrypt and view your salary using your wallet signature</li>
                <li>Data is stored on Sepolia testnet</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-600">
          <p>Built with FHEVM v0.9 • Deployed on Sepolia Testnet</p>
          <p className="text-xs mt-1 font-mono text-gray-500">
            Contract: {CONTRACT_ADDRESS.slice(0, 8)}...{CONTRACT_ADDRESS.slice(-6)}
          </p>
        </div>
      </div>
    </div>
  );
}

// Disable static generation
export const dynamic = 'force-dynamic';
