// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, externalEuint32} from "@fhevm/solidity/lib/FHE.sol";
import {ZamaEthereumConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/**
 * @title ConfidentialSalary
 * @notice A contract for storing encrypted salary information
 * @dev Users can submit their salary encrypted using FHEVM and later decrypt it with wallet signature
 */
contract ConfidentialSalary is ZamaEthereumConfig {
    // Mapping from user address to their encrypted salary
    mapping(address => euint32) public userSalaries;
    
    // Mapping to track if user has submitted salary
    mapping(address => bool) public hasSubmitted;
    
    // Mapping to store submission timestamp
    mapping(address => uint256) public submissionTimestamp;
    
    // Events
    event SalarySubmitted(address indexed user, uint256 timestamp);
    event SalaryUpdated(address indexed user, uint256 timestamp);
    
    /**
     * @notice Submit encrypted salary
     * @param encryptedSalary The encrypted salary value
     * @param proof Zero-knowledge proof for the encrypted input
     */
    function submitSalary(
        externalEuint32 encryptedSalary,
        bytes calldata proof
    ) external {
        // Convert external encrypted input to internal encrypted type
        euint32 salary = FHE.fromExternal(encryptedSalary, proof);
        
        // Store the encrypted salary
        userSalaries[msg.sender] = salary;
        submissionTimestamp[msg.sender] = block.timestamp;
        
        // Grant permissions for both contract and user
        FHE.allowThis(salary);         // Contract can access the handle
        FHE.allow(salary, msg.sender); // User can decrypt
        
        // Emit appropriate event
        if (hasSubmitted[msg.sender]) {
            emit SalaryUpdated(msg.sender, block.timestamp);
        } else {
            hasSubmitted[msg.sender] = true;
            emit SalarySubmitted(msg.sender, block.timestamp);
        }
    }
    
    /**
     * @notice Get user's encrypted salary handle
     * @return bytes32 The encrypted salary handle for decryption
     */
    function getMySalary() external view returns (bytes32) {
        require(hasSubmitted[msg.sender], "No salary submitted yet");
        return FHE.toBytes32(userSalaries[msg.sender]);
    }
    
    /**
     * @notice Get submission timestamp
     * @return uint256 The timestamp when salary was submitted
     */
    function getMySubmissionTime() external view returns (uint256) {
        require(hasSubmitted[msg.sender], "No salary submitted yet");
        return submissionTimestamp[msg.sender];
    }
    
    /**
     * @notice Check if user has submitted salary
     * @param user The address to check
     * @return bool True if user has submitted salary
     */
    function hasUserSubmitted(address user) external view returns (bool) {
        return hasSubmitted[user];
    }
}


