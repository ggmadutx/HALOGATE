#!/usr/bin/env node
/**
 * Halogate Standalone Evidence Verification Script
 * 
 * This script allows auditors to independently verify blockchain-anchored
 * compliance evidence WITHOUT trusting Halogate's infrastructure.
 * 
 * Usage:
 *   node verify-evidence.js --certificate <path-to-certificate.json>
 *   node verify-evidence.js --hash <document-sha256-hash> --proof <path-to-proof.json>
 *   node verify-evidence.js --file <path-to-document> --proof <path-to-proof.json>
 * 
 * This script requires Node.js 18+ (for native crypto module).
 * No external dependencies needed.
 */

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const https = require('https');

const EXPLORER_URLS = {
  'ethereum-sepolia': 'https://sepolia.etherscan.io/tx/',
  'base-sepolia': 'https://sepolia.basescan.org/tx/',
  'ethereum': 'https://etherscan.io/tx/',
  'polygon': 'https://polygonscan.com/tx/',
  'base': 'https://basescan.org/tx/',
};

function sha256(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function hashPair(left, right) {
  return sha256(left + right);
}

function verifyMerkleProof(leafHash, proofPath, merkleRoot) {
  let computedHash = leafHash;

  for (const step of proofPath) {
    if (step.position === 'left') {
      computedHash = hashPair(step.hash, computedHash);
    } else {
      computedHash = hashPair(computedHash, step.hash);
    }
  }

  return {
    valid: computedHash === merkleRoot,
    computedRoot: computedHash,
    expectedRoot: merkleRoot,
  };
}

function hashFile(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  return sha256(fileBuffer);
}

function printHeader() {
  console.log('');
  console.log('='.repeat(70));
  console.log('  HALOGATE EVIDENCE VERIFICATION TOOL');
  console.log('  Independent Cryptographic Proof Verification');
  console.log('  Version 1.0.0');
  console.log('='.repeat(70));
  console.log('');
}

function printStep(num, title, status, detail) {
  const icon = status === 'pass' ? '[PASS]' : status === 'fail' ? '[FAIL]' : '[INFO]';
  console.log(`  Step ${num}: ${title}`);
  console.log(`  ${icon} ${detail}`);
  console.log('');
}

function verifyCertificate(certPath) {
  printHeader();
  console.log(`  Verifying certificate: ${certPath}`);
  console.log('-'.repeat(70));
  console.log('');

  let cert;
  try {
    const raw = fs.readFileSync(certPath, 'utf8');
    cert = JSON.parse(raw);
  } catch (err) {
    console.error(`  ERROR: Cannot read certificate file: ${err.message}`);
    process.exit(1);
  }

  const required = ['documentHash', 'merkleRoot', 'proofPath', 'chain', 'transactionHash', 'blockNumber'];
  const missing = required.filter(f => !cert[f]);
  if (missing.length > 0) {
    console.error(`  ERROR: Certificate missing required fields: ${missing.join(', ')}`);
    process.exit(1);
  }

  console.log('  Certificate Details:');
  console.log(`    Certificate ID:    ${cert.certificateId || 'N/A'}`);
  console.log(`    Document Title:    ${cert.documentTitle || 'N/A'}`);
  console.log(`    Document Hash:     ${cert.documentHash}`);
  console.log(`    Merkle Root:       ${cert.merkleRoot}`);
  console.log(`    Chain:             ${cert.chain}`);
  console.log(`    Transaction Hash:  ${cert.transactionHash}`);
  console.log(`    Block Number:      ${cert.blockNumber}`);
  console.log(`    Hash Algorithm:    ${cert.hashAlgorithm || 'sha256'}`);
  console.log(`    Anchored At:       ${cert.anchoredAt || 'N/A'}`);
  console.log(`    Issued At:         ${cert.issuedAt || 'N/A'}`);
  console.log('');

  printStep(1, 'Document Hash Integrity', 'info',
    `Document hash present: ${cert.documentHash.substring(0, 16)}...`);

  const result = verifyMerkleProof(cert.documentHash, cert.proofPath, cert.merkleRoot);
  printStep(2, 'Merkle Proof Verification', result.valid ? 'pass' : 'fail',
    result.valid
      ? `Proof valid. Computed root matches: ${result.computedRoot.substring(0, 16)}...`
      : `Proof INVALID. Computed: ${result.computedRoot.substring(0, 16)}... Expected: ${result.expectedRoot.substring(0, 16)}...`);

  const explorerBase = EXPLORER_URLS[cert.chain] || '';
  const explorerUrl = cert.explorerUrl || (explorerBase + cert.transactionHash);
  printStep(3, 'On-Chain Confirmation', 'info',
    `Verify transaction on block explorer:\n         ${explorerUrl}`);

  console.log('-'.repeat(70));
  if (result.valid) {
    console.log('  RESULT: VERIFICATION PASSED');
    console.log('  The document hash is cryptographically included in the Merkle tree');
    console.log('  anchored on-chain. Verify the transaction hash independently at the');
    console.log('  explorer URL above.');
  } else {
    console.log('  RESULT: VERIFICATION FAILED');
    console.log('  The Merkle proof does NOT validate against the stated root.');
    console.log('  This certificate may be tampered or the proof is incorrect.');
  }
  console.log('-'.repeat(70));
  console.log('');

  return result.valid;
}

function verifyDocumentHash(hashOrFile, proofPath) {
  printHeader();

  let documentHash;
  if (fs.existsSync(hashOrFile)) {
    console.log(`  Hashing file: ${hashOrFile}`);
    documentHash = hashFile(hashOrFile);
    console.log(`  Computed SHA-256: ${documentHash}`);
  } else {
    documentHash = hashOrFile;
    console.log(`  Using provided hash: ${documentHash}`);
  }
  console.log('');

  let proof;
  try {
    const raw = fs.readFileSync(proofPath, 'utf8');
    proof = JSON.parse(raw);
  } catch (err) {
    console.error(`  ERROR: Cannot read proof file: ${err.message}`);
    process.exit(1);
  }

  if (!proof.proofPath || !proof.merkleRoot) {
    console.error('  ERROR: Proof file must contain proofPath and merkleRoot fields');
    process.exit(1);
  }

  const result = verifyMerkleProof(documentHash, proof.proofPath, proof.merkleRoot);

  printStep(1, 'Document Hash', 'pass', `SHA-256: ${documentHash}`);
  printStep(2, 'Merkle Proof', result.valid ? 'pass' : 'fail',
    result.valid
      ? `Valid. Computed root: ${result.computedRoot.substring(0, 16)}...`
      : `INVALID. Computed: ${result.computedRoot.substring(0, 16)}... Expected: ${result.expectedRoot.substring(0, 16)}...`);

  if (proof.explorerUrl || proof.transactionHash) {
    const url = proof.explorerUrl || (EXPLORER_URLS[proof.chain] || '') + proof.transactionHash;
    printStep(3, 'On-Chain', 'info', `Explorer: ${url}`);
  }

  console.log('-'.repeat(70));
  console.log(`  RESULT: ${result.valid ? 'VERIFICATION PASSED' : 'VERIFICATION FAILED'}`);
  console.log('-'.repeat(70));
  console.log('');

  return result.valid;
}

function printUsage() {
  printHeader();
  console.log('  Usage:');
  console.log('');
  console.log('    Verify a certificate:');
  console.log('      node verify-evidence.js --certificate <path-to-certificate.json>');
  console.log('');
  console.log('    Verify a document hash against a proof:');
  console.log('      node verify-evidence.js --hash <sha256-hash> --proof <path-to-proof.json>');
  console.log('');
  console.log('    Verify a file against a proof:');
  console.log('      node verify-evidence.js --file <path-to-file> --proof <path-to-proof.json>');
  console.log('');
  console.log('  Certificate JSON format:');
  console.log('    {');
  console.log('      "certificateId": "HG-CERT-1-1-...",');
  console.log('      "documentHash": "abc123...",');
  console.log('      "merkleRoot": "def456...",');
  console.log('      "proofPath": [{"hash": "...", "position": "left|right"}, ...],');
  console.log('      "chain": "ethereum-sepolia",');
  console.log('      "transactionHash": "0x...",');
  console.log('      "blockNumber": "123456"');
  console.log('    }');
  console.log('');
  console.log('  Proof JSON format:');
  console.log('    {');
  console.log('      "merkleRoot": "def456...",');
  console.log('      "proofPath": [{"hash": "...", "position": "left|right"}, ...],');
  console.log('      "chain": "ethereum-sepolia",');
  console.log('      "transactionHash": "0x..."');
  console.log('    }');
  console.log('');
}

const args = process.argv.slice(2);

if (args.length === 0) {
  printUsage();
  process.exit(0);
}

const flags = {};
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) {
    const key = args[i].substring(2);
    flags[key] = args[i + 1] || true;
    i++;
  }
}

if (flags.certificate) {
  const success = verifyCertificate(flags.certificate);
  process.exit(success ? 0 : 1);
} else if (flags.hash && flags.proof) {
  const success = verifyDocumentHash(flags.hash, flags.proof);
  process.exit(success ? 0 : 1);
} else if (flags.file && flags.proof) {
  const success = verifyDocumentHash(flags.file, flags.proof);
  process.exit(success ? 0 : 1);
} else {
  printUsage();
  process.exit(1);
}
