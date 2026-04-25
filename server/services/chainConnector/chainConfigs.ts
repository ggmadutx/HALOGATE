/**
 * Chain Configurations - Network and provider configurations
 *
 * Defines 30+ supported blockchain networks and their provider pools
 * Supports EVM chains, Bitcoin, Solana, and non-EVM ecosystems
 */

import type { ChainConfig, ChainNetwork, ChainProvider } from "./types";

export const CHAIN_CONFIGS: Record<ChainNetwork, ChainConfig> = {
  // ========================================
  // ===== EVM MAINNETS - ETHEREUM L1 =====
  // ========================================
  "ethereum-mainnet": {
    network: "ethereum-mainnet",
    family: "evm",
    chainId: 1,
    name: "Ethereum Mainnet",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 12,
    explorerUrl: "https://etherscan.io",
    providers: [],
  },

  // ========================================
  // ===== EVM MAINNETS - LAYER 2 ROLLUPS =====
  // ========================================
  "arbitrum-one": {
    network: "arbitrum-one",
    family: "evm",
    chainId: 42161,
    name: "Arbitrum One",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 0.25,
    explorerUrl: "https://arbiscan.io",
    providers: [],
  },
  "arbitrum-nova": {
    network: "arbitrum-nova",
    family: "evm",
    chainId: 42170,
    name: "Arbitrum Nova",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 0.25,
    explorerUrl: "https://nova.arbiscan.io",
    providers: [],
  },
  "optimism-mainnet": {
    network: "optimism-mainnet",
    family: "evm",
    chainId: 10,
    name: "Optimism",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 2,
    explorerUrl: "https://optimistic.etherscan.io",
    providers: [],
  },
  "base-mainnet": {
    network: "base-mainnet",
    family: "evm",
    chainId: 8453,
    name: "Base",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 2,
    explorerUrl: "https://basescan.org",
    providers: [],
  },
  "zksync-mainnet": {
    network: "zksync-mainnet",
    family: "evm",
    chainId: 324,
    name: "zkSync Era",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 1,
    explorerUrl: "https://explorer.zksync.io",
    providers: [],
  },
  "polygon-mainnet": {
    network: "polygon-mainnet",
    family: "evm",
    chainId: 137,
    name: "Polygon PoS",
    symbol: "MATIC",
    isTestnet: false,
    blockTime: 2,
    explorerUrl: "https://polygonscan.com",
    providers: [],
  },
  "polygon-zkevm-mainnet": {
    network: "polygon-zkevm-mainnet",
    family: "evm",
    chainId: 1101,
    name: "Polygon zkEVM",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 2,
    explorerUrl: "https://zkevm.polygonscan.com",
    providers: [],
  },
  "linea-mainnet": {
    network: "linea-mainnet",
    family: "evm",
    chainId: 59144,
    name: "Linea",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 12,
    explorerUrl: "https://lineascan.build",
    providers: [],
  },
  "scroll-mainnet": {
    network: "scroll-mainnet",
    family: "evm",
    chainId: 534352,
    name: "Scroll",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 3,
    explorerUrl: "https://scrollscan.com",
    providers: [],
  },
  "mantle-mainnet": {
    network: "mantle-mainnet",
    family: "evm",
    chainId: 5000,
    name: "Mantle",
    symbol: "MNT",
    isTestnet: false,
    blockTime: 2,
    explorerUrl: "https://mantlescan.xyz",
    providers: [],
  },
  "blast-mainnet": {
    network: "blast-mainnet",
    family: "evm",
    chainId: 81457,
    name: "Blast",
    symbol: "ETH",
    isTestnet: false,
    blockTime: 2,
    explorerUrl: "https://blastscan.io",
    providers: [],
  },

  // ========================================
  // ===== EVM MAINNETS - ALTERNATIVE L1s =====
  // ========================================
  "bnb-mainnet": {
    network: "bnb-mainnet",
    family: "evm",
    chainId: 56,
    name: "BNB Smart Chain",
    symbol: "BNB",
    isTestnet: false,
    blockTime: 3,
    explorerUrl: "https://bscscan.com",
    providers: [],
  },
  "avalanche-mainnet": {
    network: "avalanche-mainnet",
    family: "evm",
    chainId: 43114,
    name: "Avalanche C-Chain",
    symbol: "AVAX",
    isTestnet: false,
    blockTime: 2,
    explorerUrl: "https://snowtrace.io",
    providers: [],
  },
  "fantom-mainnet": {
    network: "fantom-mainnet",
    family: "evm",
    chainId: 250,
    name: "Fantom Opera",
    symbol: "FTM",
    isTestnet: false,
    blockTime: 1,
    explorerUrl: "https://ftmscan.com",
    providers: [],
  },
  "cronos-mainnet": {
    network: "cronos-mainnet",
    family: "evm",
    chainId: 25,
    name: "Cronos",
    symbol: "CRO",
    isTestnet: false,
    blockTime: 6,
    explorerUrl: "https://cronoscan.com",
    providers: [],
  },
  "gnosis-mainnet": {
    network: "gnosis-mainnet",
    family: "evm",
    chainId: 100,
    name: "Gnosis Chain",
    symbol: "xDAI",
    isTestnet: false,
    blockTime: 5,
    explorerUrl: "https://gnosisscan.io",
    providers: [],
  },
  "celo-mainnet": {
    network: "celo-mainnet",
    family: "evm",
    chainId: 42220,
    name: "Celo",
    symbol: "CELO",
    isTestnet: false,
    blockTime: 5,
    explorerUrl: "https://celoscan.io",
    providers: [],
  },
  "moonbeam-mainnet": {
    network: "moonbeam-mainnet",
    family: "evm",
    chainId: 1284,
    name: "Moonbeam",
    symbol: "GLMR",
    isTestnet: false,
    blockTime: 12,
    explorerUrl: "https://moonscan.io",
    providers: [],
  },
  "moonriver-mainnet": {
    network: "moonriver-mainnet",
    family: "evm",
    chainId: 1285,
    name: "Moonriver",
    symbol: "MOVR",
    isTestnet: false,
    blockTime: 12,
    explorerUrl: "https://moonriver.moonscan.io",
    providers: [],
  },

  // ========================================
  // ===== NON-EVM MAINNETS =====
  // ========================================
  "bitcoin-mainnet": {
    network: "bitcoin-mainnet",
    family: "bitcoin",
    name: "Bitcoin Mainnet",
    symbol: "BTC",
    isTestnet: false,
    blockTime: 600,
    explorerUrl: "https://blockstream.info",
    providers: [],
  },
  "solana-mainnet": {
    network: "solana-mainnet",
    family: "solana",
    name: "Solana Mainnet",
    symbol: "SOL",
    isTestnet: false,
    blockTime: 0.4,
    explorerUrl: "https://explorer.solana.com",
    providers: [],
  },
  "cosmos-hub": {
    network: "cosmos-hub",
    family: "cosmos",
    name: "Cosmos Hub",
    symbol: "ATOM",
    isTestnet: false,
    blockTime: 6,
    explorerUrl: "https://www.mintscan.io/cosmos",
    providers: [],
  },
  "polkadot-mainnet": {
    network: "polkadot-mainnet",
    family: "polkadot",
    name: "Polkadot",
    symbol: "DOT",
    isTestnet: false,
    blockTime: 6,
    explorerUrl: "https://polkadot.subscan.io",
    providers: [],
  },
  "near-mainnet": {
    network: "near-mainnet",
    family: "near",
    name: "NEAR Protocol",
    symbol: "NEAR",
    isTestnet: false,
    blockTime: 1,
    explorerUrl: "https://explorer.near.org",
    providers: [],
  },
  "sui-mainnet": {
    network: "sui-mainnet",
    family: "sui",
    name: "Sui",
    symbol: "SUI",
    isTestnet: false,
    blockTime: 0.5,
    explorerUrl: "https://suiscan.xyz",
    providers: [],
  },
  "aptos-mainnet": {
    network: "aptos-mainnet",
    family: "aptos",
    name: "Aptos",
    symbol: "APT",
    isTestnet: false,
    blockTime: 0.5,
    explorerUrl: "https://explorer.aptoslabs.com",
    providers: [],
  },
  "ton-mainnet": {
    network: "ton-mainnet",
    family: "ton",
    name: "TON",
    symbol: "TON",
    isTestnet: false,
    blockTime: 5,
    explorerUrl: "https://tonscan.org",
    providers: [],
  },
  "cardano-mainnet": {
    network: "cardano-mainnet",
    family: "cardano",
    name: "Cardano",
    symbol: "ADA",
    isTestnet: false,
    blockTime: 20,
    explorerUrl: "https://cardanoscan.io",
    providers: [],
  },
  "xrp-mainnet": {
    network: "xrp-mainnet",
    family: "xrp",
    name: "XRP Ledger",
    symbol: "XRP",
    isTestnet: false,
    blockTime: 4,
    explorerUrl: "https://xrpscan.com",
    providers: [],
  },
  "stellar-mainnet": {
    network: "stellar-mainnet",
    family: "stellar",
    name: "Stellar",
    symbol: "XLM",
    isTestnet: false,
    blockTime: 5,
    explorerUrl: "https://stellar.expert",
    providers: [],
  },
  "tron-mainnet": {
    network: "tron-mainnet",
    family: "tron",
    name: "TRON",
    symbol: "TRX",
    isTestnet: false,
    blockTime: 3,
    explorerUrl: "https://tronscan.org",
    providers: [],
  },

  // ========================================
  // ===== EVM TESTNETS - ETHEREUM L1 =====
  // ========================================
  "ethereum-sepolia": {
    network: "ethereum-sepolia",
    family: "evm",
    chainId: 11155111,
    name: "Ethereum Sepolia",
    symbol: "ETH",
    isTestnet: true,
    blockTime: 12,
    explorerUrl: "https://sepolia.etherscan.io",
    providers: [],
  },
  "ethereum-holesky": {
    network: "ethereum-holesky",
    family: "evm",
    chainId: 17000,
    name: "Ethereum Holesky",
    symbol: "ETH",
    isTestnet: true,
    blockTime: 12,
    explorerUrl: "https://holesky.etherscan.io",
    providers: [],
  },

  // ========================================
  // ===== EVM TESTNETS - LAYER 2 ROLLUPS =====
  // ========================================
  "arbitrum-sepolia": {
    network: "arbitrum-sepolia",
    family: "evm",
    chainId: 421614,
    name: "Arbitrum Sepolia",
    symbol: "ETH",
    isTestnet: true,
    blockTime: 0.28,
    explorerUrl: "https://sepolia.arbiscan.io",
    providers: [],
  },
  "optimism-sepolia": {
    network: "optimism-sepolia",
    family: "evm",
    chainId: 11155420,
    name: "Optimism Sepolia",
    symbol: "ETH",
    isTestnet: true,
    blockTime: 2,
    explorerUrl: "https://sepolia-optimism.etherscan.io",
    providers: [],
  },
  "base-sepolia": {
    network: "base-sepolia",
    family: "evm",
    chainId: 84532,
    name: "Base Sepolia",
    symbol: "ETH",
    isTestnet: true,
    blockTime: 2,
    explorerUrl: "https://sepolia.basescan.org",
    providers: [],
  },
  "zksync-sepolia": {
    network: "zksync-sepolia",
    family: "evm",
    chainId: 300,
    name: "zkSync Sepolia",
    symbol: "ETH",
    isTestnet: true,
    blockTime: 1,
    explorerUrl: "https://sepolia.explorer.zksync.io",
    providers: [],
  },
  "polygon-amoy": {
    network: "polygon-amoy",
    family: "evm",
    chainId: 80002,
    name: "Polygon Amoy",
    symbol: "MATIC",
    isTestnet: true,
    blockTime: 2,
    explorerUrl: "https://amoy.polygonscan.com",
    providers: [],
  },
  "linea-sepolia": {
    network: "linea-sepolia",
    family: "evm",
    chainId: 59141,
    name: "Linea Sepolia",
    symbol: "ETH",
    isTestnet: true,
    blockTime: 12,
    explorerUrl: "https://sepolia.lineascan.build",
    providers: [],
  },
  "scroll-sepolia": {
    network: "scroll-sepolia",
    family: "evm",
    chainId: 534351,
    name: "Scroll Sepolia",
    symbol: "ETH",
    isTestnet: true,
    blockTime: 3,
    explorerUrl: "https://sepolia.scrollscan.com",
    providers: [],
  },
  "mantle-sepolia": {
    network: "mantle-sepolia",
    family: "evm",
    chainId: 5003,
    name: "Mantle Sepolia",
    symbol: "MNT",
    isTestnet: true,
    blockTime: 2,
    explorerUrl: "https://sepolia.mantlescan.xyz",
    providers: [],
  },
  "blast-sepolia": {
    network: "blast-sepolia",
    family: "evm",
    chainId: 168587773,
    name: "Blast Sepolia",
    symbol: "ETH",
    isTestnet: true,
    blockTime: 2,
    explorerUrl: "https://sepolia.blastscan.io",
    providers: [],
  },

  // ========================================
  // ===== EVM TESTNETS - ALTERNATIVE L1s =====
  // ========================================
  "bnb-testnet": {
    network: "bnb-testnet",
    family: "evm",
    chainId: 97,
    name: "BNB Smart Chain Testnet",
    symbol: "tBNB",
    isTestnet: true,
    blockTime: 3,
    explorerUrl: "https://testnet.bscscan.com",
    providers: [],
  },
  "avalanche-fuji": {
    network: "avalanche-fuji",
    family: "evm",
    chainId: 43113,
    name: "Avalanche Fuji",
    symbol: "AVAX",
    isTestnet: true,
    blockTime: 2,
    explorerUrl: "https://testnet.snowtrace.io",
    providers: [],
  },
  "fantom-testnet": {
    network: "fantom-testnet",
    family: "evm",
    chainId: 4002,
    name: "Fantom Testnet",
    symbol: "FTM",
    isTestnet: true,
    blockTime: 1,
    explorerUrl: "https://testnet.ftmscan.com",
    providers: [],
  },
  "cronos-testnet": {
    network: "cronos-testnet",
    family: "evm",
    chainId: 338,
    name: "Cronos Testnet",
    symbol: "tCRO",
    isTestnet: true,
    blockTime: 6,
    explorerUrl: "https://testnet.cronoscan.com",
    providers: [],
  },
  "gnosis-chiado": {
    network: "gnosis-chiado",
    family: "evm",
    chainId: 10200,
    name: "Gnosis Chiado",
    symbol: "xDAI",
    isTestnet: true,
    blockTime: 5,
    explorerUrl: "https://gnosis-chiado.blockscout.com",
    providers: [],
  },
  "celo-alfajores": {
    network: "celo-alfajores",
    family: "evm",
    chainId: 44787,
    name: "Celo Alfajores",
    symbol: "CELO",
    isTestnet: true,
    blockTime: 5,
    explorerUrl: "https://alfajores.celoscan.io",
    providers: [],
  },
  "moonbase-alpha": {
    network: "moonbase-alpha",
    family: "evm",
    chainId: 1287,
    name: "Moonbase Alpha",
    symbol: "DEV",
    isTestnet: true,
    blockTime: 12,
    explorerUrl: "https://moonbase.moonscan.io",
    providers: [],
  },

  // ========================================
  // ===== NON-EVM TESTNETS =====
  // ========================================
  "bitcoin-testnet": {
    network: "bitcoin-testnet",
    family: "bitcoin",
    name: "Bitcoin Testnet",
    symbol: "tBTC",
    isTestnet: true,
    blockTime: 600,
    explorerUrl: "https://blockstream.info/testnet",
    providers: [],
  },
  "solana-devnet": {
    network: "solana-devnet",
    family: "solana",
    name: "Solana Devnet",
    symbol: "SOL",
    isTestnet: true,
    blockTime: 0.4,
    explorerUrl: "https://explorer.solana.com?cluster=devnet",
    providers: [],
  },
  "solana-testnet": {
    network: "solana-testnet",
    family: "solana",
    name: "Solana Testnet",
    symbol: "SOL",
    isTestnet: true,
    blockTime: 0.4,
    explorerUrl: "https://explorer.solana.com?cluster=testnet",
    providers: [],
  },
  "near-testnet": {
    network: "near-testnet",
    family: "near",
    name: "NEAR Testnet",
    symbol: "NEAR",
    isTestnet: true,
    blockTime: 1,
    explorerUrl: "https://explorer.testnet.near.org",
    providers: [],
  },
  "sui-testnet": {
    network: "sui-testnet",
    family: "sui",
    name: "Sui Testnet",
    symbol: "SUI",
    isTestnet: true,
    blockTime: 0.5,
    explorerUrl: "https://suiscan.xyz/testnet",
    providers: [],
  },
  "aptos-testnet": {
    network: "aptos-testnet",
    family: "aptos",
    name: "Aptos Testnet",
    symbol: "APT",
    isTestnet: true,
    blockTime: 0.5,
    explorerUrl: "https://explorer.aptoslabs.com/?network=testnet",
    providers: [],
  },
  "ton-testnet": {
    network: "ton-testnet",
    family: "ton",
    name: "TON Testnet",
    symbol: "TON",
    isTestnet: true,
    blockTime: 5,
    explorerUrl: "https://testnet.tonscan.org",
    providers: [],
  },
  "cardano-preprod": {
    network: "cardano-preprod",
    family: "cardano",
    name: "Cardano PreProd",
    symbol: "tADA",
    isTestnet: true,
    blockTime: 20,
    explorerUrl: "https://preprod.cardanoscan.io",
    providers: [],
  },
  "xrp-testnet": {
    network: "xrp-testnet",
    family: "xrp",
    name: "XRP Ledger Testnet",
    symbol: "XRP",
    isTestnet: true,
    blockTime: 4,
    explorerUrl: "https://testnet.xrpl.org",
    providers: [],
  },
  "stellar-testnet": {
    network: "stellar-testnet",
    family: "stellar",
    name: "Stellar Testnet",
    symbol: "XLM",
    isTestnet: true,
    blockTime: 5,
    explorerUrl: "https://stellar.expert/explorer/testnet",
    providers: [],
  },
  "tron-nile": {
    network: "tron-nile",
    family: "tron",
    name: "TRON Nile",
    symbol: "TRX",
    isTestnet: true,
    blockTime: 3,
    explorerUrl: "https://nile.tronscan.org",
    providers: [],
  },

  // ========================================
  // ===== DUSK NETWORK =====
  // ========================================
  "dusk-mainnet": {
    network: "dusk-mainnet",
    family: "dusk",
    name: "Dusk Network",
    symbol: "DUSK",
    isTestnet: false,
    blockTime: 8,
    explorerUrl: "https://explorer.dusk.network",
    providers: [],
  },
  "dusk-testnet": {
    network: "dusk-testnet",
    family: "dusk",
    name: "Dusk Testnet",
    symbol: "DUSK",
    isTestnet: true,
    blockTime: 8,
    explorerUrl: "https://explorer.testnet.dusk.network",
    providers: [],
  },
};

export function getPublicProviders(): ChainProvider[] {
  return [
    // ========================================
    // ===== ETHEREUM MAINNET =====
    // ========================================
    {
      id: "eth-mainnet-public-1",
      name: "Ethereum LlamaRPC",
      type: "public",
      network: "ethereum-mainnet",
      endpoint: "https://eth.llamarpc.com",
      priority: 10,
      rateLimit: { requestsPerSecond: 5, requestsPerDay: 10000 },
      status: "active",
    },
    {
      id: "eth-mainnet-public-2",
      name: "Cloudflare Ethereum",
      type: "public",
      network: "ethereum-mainnet",
      endpoint: "https://cloudflare-eth.com",
      priority: 7,
      rateLimit: { requestsPerSecond: 5, requestsPerDay: 10000 },
      status: "active",
    },
    {
      id: "eth-mainnet-public-3",
      name: "PublicNode Ethereum",
      type: "public",
      network: "ethereum-mainnet",
      endpoint: "https://ethereum-rpc.publicnode.com",
      priority: 9,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "eth-mainnet-public-4",
      name: "1RPC Ethereum",
      type: "public",
      network: "ethereum-mainnet",
      endpoint: "https://1rpc.io/eth",
      priority: 8,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // ===== ETHEREUM TESTNETS =====
    {
      id: "eth-sepolia-drpc",
      name: "Sepolia DRPC",
      type: "public",
      network: "ethereum-sepolia",
      endpoint: "https://sepolia.drpc.org",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "eth-sepolia-public",
      name: "Sepolia Public RPC",
      type: "public",
      network: "ethereum-sepolia",
      endpoint: "https://ethereum-sepolia-rpc.publicnode.com",
      priority: 8,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "eth-holesky-drpc",
      name: "Holesky DRPC",
      type: "public",
      network: "ethereum-holesky",
      endpoint: "https://holesky.drpc.org",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "eth-holesky-public",
      name: "Holesky PublicNode",
      type: "public",
      network: "ethereum-holesky",
      endpoint: "https://1rpc.io/holesky",
      priority: 8,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // ========================================
    // ===== LAYER 2 ROLLUPS - MAINNETS =====
    // ========================================

    // ARBITRUM
    {
      id: "arbitrum-one-public",
      name: "Arbitrum One Official RPC",
      type: "public",
      network: "arbitrum-one",
      endpoint: "https://arb1.arbitrum.io/rpc",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "arbitrum-one-1rpc",
      name: "Arbitrum One 1RPC",
      type: "public",
      network: "arbitrum-one",
      endpoint: "https://1rpc.io/arb",
      priority: 9,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "arbitrum-nova-public",
      name: "Arbitrum Nova Official RPC",
      type: "public",
      network: "arbitrum-nova",
      endpoint: "https://nova.arbitrum.io/rpc",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "arbitrum-sepolia-official",
      name: "Arbitrum Sepolia Official",
      type: "public",
      network: "arbitrum-sepolia",
      endpoint: "https://sepolia-rollup.arbitrum.io/rpc",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // OPTIMISM
    {
      id: "optimism-mainnet-public",
      name: "Optimism Official RPC",
      type: "public",
      network: "optimism-mainnet",
      endpoint: "https://mainnet.optimism.io",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "optimism-mainnet-1rpc",
      name: "Optimism 1RPC",
      type: "public",
      network: "optimism-mainnet",
      endpoint: "https://1rpc.io/op",
      priority: 9,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "optimism-sepolia-official",
      name: "Optimism Sepolia Official",
      type: "public",
      network: "optimism-sepolia",
      endpoint: "https://sepolia.optimism.io",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // BASE
    {
      id: "base-mainnet-public",
      name: "Base Official RPC",
      type: "public",
      network: "base-mainnet",
      endpoint: "https://mainnet.base.org",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "base-mainnet-1rpc",
      name: "Base 1RPC",
      type: "public",
      network: "base-mainnet",
      endpoint: "https://1rpc.io/base",
      priority: 9,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "base-sepolia-official",
      name: "Base Sepolia Official",
      type: "public",
      network: "base-sepolia",
      endpoint: "https://sepolia.base.org",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // ZKSYNC
    {
      id: "zksync-mainnet-official",
      name: "zkSync Era Official",
      type: "public",
      network: "zksync-mainnet",
      endpoint: "https://mainnet.era.zksync.io",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "zksync-sepolia-official",
      name: "zkSync Sepolia Official",
      type: "public",
      network: "zksync-sepolia",
      endpoint: "https://sepolia.era.zksync.dev",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // POLYGON
    {
      id: "polygon-mainnet-public",
      name: "Polygon Public RPC",
      type: "public",
      network: "polygon-mainnet",
      endpoint: "https://polygon-rpc.com",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "polygon-mainnet-1rpc",
      name: "Polygon 1RPC",
      type: "public",
      network: "polygon-mainnet",
      endpoint: "https://1rpc.io/matic",
      priority: 9,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "polygon-zkevm-public",
      name: "Polygon zkEVM Official",
      type: "public",
      network: "polygon-zkevm-mainnet",
      endpoint: "https://zkevm-rpc.com",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "polygon-amoy-public",
      name: "Polygon Amoy Official",
      type: "public",
      network: "polygon-amoy",
      endpoint: "https://rpc-amoy.polygon.technology",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // LINEA
    {
      id: "linea-mainnet-official",
      name: "Linea Mainnet Official",
      type: "public",
      network: "linea-mainnet",
      endpoint: "https://rpc.linea.build",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "linea-sepolia-official",
      name: "Linea Sepolia Official",
      type: "public",
      network: "linea-sepolia",
      endpoint: "https://rpc.sepolia.linea.build",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // SCROLL
    {
      id: "scroll-mainnet-official",
      name: "Scroll Mainnet Official",
      type: "public",
      network: "scroll-mainnet",
      endpoint: "https://rpc.scroll.io",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "scroll-sepolia-official",
      name: "Scroll Sepolia Official",
      type: "public",
      network: "scroll-sepolia",
      endpoint: "https://sepolia-rpc.scroll.io",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // MANTLE
    {
      id: "mantle-mainnet-official",
      name: "Mantle Mainnet Official",
      type: "public",
      network: "mantle-mainnet",
      endpoint: "https://rpc.mantle.xyz",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "mantle-sepolia-official",
      name: "Mantle Sepolia Official",
      type: "public",
      network: "mantle-sepolia",
      endpoint: "https://rpc.sepolia.mantle.xyz",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // BLAST
    {
      id: "blast-mainnet-official",
      name: "Blast Mainnet Official",
      type: "public",
      network: "blast-mainnet",
      endpoint: "https://rpc.blast.io",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "blast-sepolia-official",
      name: "Blast Sepolia Official",
      type: "public",
      network: "blast-sepolia",
      endpoint: "https://sepolia.blast.io",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // ========================================
    // ===== ALTERNATIVE L1s =====
    // ========================================

    // BNB CHAIN
    {
      id: "bnb-mainnet-public",
      name: "BNB Chain Official RPC",
      type: "public",
      network: "bnb-mainnet",
      endpoint: "https://bsc-dataseed.bnbchain.org",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "bnb-mainnet-1rpc",
      name: "BNB Chain 1RPC",
      type: "public",
      network: "bnb-mainnet",
      endpoint: "https://1rpc.io/bnb",
      priority: 9,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "bnb-testnet-official",
      name: "BNB Testnet Official",
      type: "public",
      network: "bnb-testnet",
      endpoint: "https://data-seed-prebsc-1-s1.bnbchain.org:8545",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // AVALANCHE
    {
      id: "avalanche-mainnet-public",
      name: "Avalanche Official RPC",
      type: "public",
      network: "avalanche-mainnet",
      endpoint: "https://api.avax.network/ext/bc/C/rpc",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "avalanche-mainnet-1rpc",
      name: "Avalanche 1RPC",
      type: "public",
      network: "avalanche-mainnet",
      endpoint: "https://1rpc.io/avax/c",
      priority: 9,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "avalanche-fuji-official",
      name: "Avalanche Fuji Official",
      type: "public",
      network: "avalanche-fuji",
      endpoint: "https://api.avax-test.network/ext/bc/C/rpc",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // FANTOM
    {
      id: "fantom-mainnet-public",
      name: "Fantom Official RPC",
      type: "public",
      network: "fantom-mainnet",
      endpoint: "https://fantom-rpc.publicnode.com",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "fantom-testnet-official",
      name: "Fantom Testnet Official",
      type: "public",
      network: "fantom-testnet",
      endpoint: "https://rpc.testnet.fantom.network",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // CRONOS
    {
      id: "cronos-mainnet-public",
      name: "Cronos Official RPC",
      type: "public",
      network: "cronos-mainnet",
      endpoint: "https://evm.cronos.org",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "cronos-testnet-public",
      name: "Cronos Testnet Official",
      type: "public",
      network: "cronos-testnet",
      endpoint: "https://evm-t3.cronos.org",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // GNOSIS
    {
      id: "gnosis-mainnet-public",
      name: "Gnosis Official RPC",
      type: "public",
      network: "gnosis-mainnet",
      endpoint: "https://rpc.gnosischain.com",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "gnosis-chiado-official",
      name: "Gnosis Chiado Official",
      type: "public",
      network: "gnosis-chiado",
      endpoint: "https://rpc.chiadochain.net",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // CELO
    {
      id: "celo-mainnet-public",
      name: "Celo Official RPC",
      type: "public",
      network: "celo-mainnet",
      endpoint: "https://forno.celo.org",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "celo-alfajores-official",
      name: "Celo Alfajores Official",
      type: "public",
      network: "celo-alfajores",
      endpoint: "https://alfajores.celoscan.xyz/api/eth-rpc",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // MOONBEAM
    {
      id: "moonbeam-mainnet-public",
      name: "Moonbeam Official RPC",
      type: "public",
      network: "moonbeam-mainnet",
      endpoint: "https://rpc.api.moonbeam.network",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "moonriver-mainnet-public",
      name: "Moonriver Official RPC",
      type: "public",
      network: "moonriver-mainnet",
      endpoint: "https://rpc.api.moonriver.moonbeam.network",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "moonbase-alpha-official",
      name: "Moonbase Alpha Official",
      type: "public",
      network: "moonbase-alpha",
      endpoint: "https://rpc.api.moonbase.moonbeam.network",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // ========================================
    // ===== NON-EVM CHAINS =====
    // ========================================

    // BITCOIN
    {
      id: "bitcoin-mainnet-blockstream",
      name: "Blockstream API",
      type: "blockstream",
      network: "bitcoin-mainnet",
      endpoint: "https://blockstream.info/api",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 100000 },
      status: "active",
    },
    {
      id: "bitcoin-testnet-mempool",
      name: "Mempool.space Testnet API",
      type: "blockstream",
      network: "bitcoin-testnet",
      endpoint: "https://mempool.space/testnet/api",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 100000 },
      status: "active",
    },
    {
      id: "bitcoin-testnet-blockstream",
      name: "Blockstream Testnet API",
      type: "blockstream",
      network: "bitcoin-testnet",
      endpoint: "https://blockstream.info/testnet/api",
      priority: 9,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 100000 },
      status: "active",
    },

    // SOLANA
    {
      id: "solana-mainnet-public",
      name: "Solana Mainnet RPC",
      type: "solana-rpc",
      network: "solana-mainnet",
      endpoint: "https://api.mainnet-beta.solana.com",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 100000 },
      status: "active",
    },
    {
      id: "solana-devnet-public",
      name: "Solana Devnet RPC",
      type: "solana-rpc",
      network: "solana-devnet",
      endpoint: "https://api.devnet.solana.com",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 100000 },
      status: "active",
    },
    {
      id: "solana-testnet-public",
      name: "Solana Testnet RPC",
      type: "solana-rpc",
      network: "solana-testnet",
      endpoint: "https://api.testnet.solana.com",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 100000 },
      status: "active",
    },

    // COSMOS
    {
      id: "cosmos-hub-public",
      name: "Cosmos Hub RPC",
      type: "cosmos-rpc",
      network: "cosmos-hub",
      endpoint: "https://cosmos-rpc.publicnode.com:443",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // POLKADOT
    {
      id: "polkadot-mainnet-public",
      name: "Polkadot RPC",
      type: "polkadot-rpc",
      network: "polkadot-mainnet",
      endpoint: "https://rpc.polkadot.io",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // NEAR
    {
      id: "near-mainnet-public",
      name: "NEAR Mainnet RPC",
      type: "near-rpc",
      network: "near-mainnet",
      endpoint: "https://rpc.mainnet.near.org",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "near-testnet-public",
      name: "NEAR Testnet RPC",
      type: "near-rpc",
      network: "near-testnet",
      endpoint: "https://rpc.testnet.near.org",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // SUI
    {
      id: "sui-mainnet-public",
      name: "Sui Mainnet RPC",
      type: "sui-rpc",
      network: "sui-mainnet",
      endpoint: "https://fullnode.mainnet.sui.io:443",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "sui-testnet-public",
      name: "Sui Testnet RPC",
      type: "sui-rpc",
      network: "sui-testnet",
      endpoint: "https://fullnode.testnet.sui.io:443",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // APTOS
    {
      id: "aptos-mainnet-public",
      name: "Aptos Mainnet RPC",
      type: "aptos-rpc",
      network: "aptos-mainnet",
      endpoint: "https://fullnode.mainnet.aptoslabs.com/v1",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "aptos-testnet-public",
      name: "Aptos Testnet RPC",
      type: "aptos-rpc",
      network: "aptos-testnet",
      endpoint: "https://fullnode.testnet.aptoslabs.com/v1",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // TON
    {
      id: "ton-mainnet-public",
      name: "TON Mainnet RPC",
      type: "ton-rpc",
      network: "ton-mainnet",
      endpoint: "https://toncenter.com/api/v2/jsonRPC",
      priority: 10,
      rateLimit: { requestsPerSecond: 5, requestsPerDay: 30000 },
      status: "active",
    },
    {
      id: "ton-testnet-public",
      name: "TON Testnet RPC",
      type: "ton-rpc",
      network: "ton-testnet",
      endpoint: "https://testnet.toncenter.com/api/v2/jsonRPC",
      priority: 10,
      rateLimit: { requestsPerSecond: 5, requestsPerDay: 30000 },
      status: "active",
    },

    // CARDANO
    {
      id: "cardano-mainnet-public",
      name: "Cardano Mainnet RPC",
      type: "cardano-rpc",
      network: "cardano-mainnet",
      endpoint: "https://cardano-mainnet.blockfrost.io/api/v0",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "cardano-preprod-public",
      name: "Cardano PreProd RPC",
      type: "cardano-rpc",
      network: "cardano-preprod",
      endpoint: "https://cardano-preprod.blockfrost.io/api/v0",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // XRP LEDGER
    {
      id: "xrp-mainnet-public",
      name: "XRP Mainnet RPC",
      type: "xrp-rpc",
      network: "xrp-mainnet",
      endpoint: "https://xrplcluster.com",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "xrp-testnet-public",
      name: "XRP Testnet RPC",
      type: "xrp-rpc",
      network: "xrp-testnet",
      endpoint: "https://s.altnet.rippletest.net:51234",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // STELLAR
    {
      id: "stellar-mainnet-public",
      name: "Stellar Mainnet Horizon",
      type: "stellar-rpc",
      network: "stellar-mainnet",
      endpoint: "https://horizon.stellar.org",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "stellar-testnet-public",
      name: "Stellar Testnet Horizon",
      type: "stellar-rpc",
      network: "stellar-testnet",
      endpoint: "https://horizon-testnet.stellar.org",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // TRON
    {
      id: "tron-mainnet-public",
      name: "TRON Mainnet API",
      type: "tron-rpc",
      network: "tron-mainnet",
      endpoint: "https://api.trongrid.io",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "tron-nile-public",
      name: "TRON Nile API",
      type: "tron-rpc",
      network: "tron-nile",
      endpoint: "https://nile.trongrid.io",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },

    // DUSK NETWORK
    {
      id: "dusk-mainnet-official",
      name: "Dusk Mainnet RPC",
      type: "dusk-rpc",
      network: "dusk-mainnet",
      endpoint: "https://rpc.dusk.network",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
    {
      id: "dusk-testnet-official",
      name: "Dusk Testnet RPC",
      type: "dusk-rpc",
      network: "dusk-testnet",
      endpoint: "https://rpc.testnet.dusk.network",
      priority: 10,
      rateLimit: { requestsPerSecond: 10, requestsPerDay: 50000 },
      status: "active",
    },
  ];
}

function initializeProviders(): void {
  const publicProviders = getPublicProviders();

  for (const provider of publicProviders) {
    const config = CHAIN_CONFIGS[provider.network];
    if (config) {
      config.providers.push(provider);
    }
  }
}

initializeProviders();

export function getNetworkConfig(network: ChainNetwork): ChainConfig {
  const config = CHAIN_CONFIGS[network];
  if (!config) {
    throw new Error(`Unknown network: ${network}`);
  }
  return config;
}

export function getActiveNetworks(): ChainNetwork[] {
  return Object.values(CHAIN_CONFIGS)
    .filter((config) => config.providers.length > 0 && !config.isTestnet)
    .map((config) => config.network);
}

export function getSupportedNetworks(): ChainNetwork[] {
  return Object.keys(CHAIN_CONFIGS) as ChainNetwork[];
}

export function getTestnetNetworks(): ChainNetwork[] {
  return Object.values(CHAIN_CONFIGS)
    .filter((config) => config.isTestnet)
    .map((config) => config.network);
}

export function getMainnetNetworks(): ChainNetwork[] {
  return Object.values(CHAIN_CONFIGS)
    .filter((config) => !config.isTestnet)
    .map((config) => config.network);
}

export function getProvidersForNetwork(network: ChainNetwork): ChainProvider[] {
  const config = CHAIN_CONFIGS[network];
  if (!config) {
    return [];
  }
  return config.providers
    .filter((p) => p.status === "active")
    .sort((a, b) => b.priority - a.priority);
}

export function getNetworksByFamily(family: string): ChainNetwork[] {
  return Object.values(CHAIN_CONFIGS)
    .filter((config) => config.family === family)
    .map((config) => config.network);
}

export function getEVMNetworks(): ChainNetwork[] {
  return getNetworksByFamily("evm");
}

export function getNonEVMNetworks(): ChainNetwork[] {
  return Object.values(CHAIN_CONFIGS)
    .filter((config) => config.family !== "evm")
    .map((config) => config.network);
}

export function getNetworkStats(): {
  total: number;
  evm: number;
  nonEvm: number;
  mainnets: number;
  testnets: number;
  active: number;
} {
  const networks = Object.values(CHAIN_CONFIGS);
  const evm = networks.filter((n) => n.family === "evm").length;
  const nonEvm = networks.filter((n) => n.family !== "evm").length;
  const mainnets = networks.filter((n) => !n.isTestnet).length;
  const testnets = networks.filter((n) => n.isTestnet).length;
  const active = networks.filter((n) => n.providers.length > 0).length;

  return {
    total: networks.length,
    evm,
    nonEvm,
    mainnets,
    testnets,
    active,
  };
}
