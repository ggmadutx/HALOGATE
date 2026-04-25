/**
 * Non-EVM Connector Stubs
 *
 * healthCheck() returns status for monitoring. getBalance(), getTransaction(),
 * and getRecentTransactions() throw — callers must handle the error and surface
 * "chain not yet supported" to users rather than showing fabricated data.
 */

import crypto from "crypto";
import type {
  ChainNetwork,
  ChainFamily,
  WalletBalance,
  TransactionReceipt,
  NonEVMHealthCheck,
  NonEVMConnector,
} from "./types";
import { getNetworkConfig, getProvidersForNetwork } from "./chainConfigs";

function generateEvidenceHash(data: any): string {
  const json = JSON.stringify(data, Object.keys(data).sort());
  return crypto.createHash("sha256").update(json).digest("hex");
}

function generateMockTxHash(network: ChainNetwork): string {
  const prefix = network.split("-")[0].toUpperCase().slice(0, 4);
  return `${prefix}${crypto.randomBytes(30).toString("hex")}`;
}

function generateMockAddress(family: ChainFamily): string {
  switch (family) {
    case "cosmos":
      return `cosmos1${crypto.randomBytes(19).toString("hex")}`;
    case "polkadot":
      return `1${crypto.randomBytes(31).toString("hex").slice(0, 47)}`;
    case "near":
      return `${crypto.randomBytes(8).toString("hex")}.near`;
    case "sui":
      return `0x${crypto.randomBytes(32).toString("hex")}`;
    case "aptos":
      return `0x${crypto.randomBytes(32).toString("hex")}`;
    case "ton":
      return `EQ${crypto.randomBytes(32).toString("base64").slice(0, 46)}`;
    case "cardano":
      return `addr1q${crypto.randomBytes(28).toString("hex")}`;
    case "xrp":
      return `r${crypto.randomBytes(20).toString("hex").slice(0, 33)}`;
    case "stellar":
      return `G${crypto.randomBytes(28).toString("hex").toUpperCase().slice(0, 55)}`;
    case "tron":
      return `T${crypto.randomBytes(20).toString("hex").slice(0, 33)}`;
    default:
      return `0x${crypto.randomBytes(20).toString("hex")}`;
  }
}

abstract class BaseNonEVMConnector implements NonEVMConnector {
  network: ChainNetwork;
  family: ChainFamily;
  protected config: ReturnType<typeof getNetworkConfig>;

  constructor(network: ChainNetwork) {
    this.network = network;
    this.config = getNetworkConfig(network);
    this.family = this.config.family;
  }

  abstract healthCheck(): Promise<NonEVMHealthCheck>;

  async getBalance(_address: string): Promise<WalletBalance> {
    throw new Error(`${this.family} chain connector is not yet implemented`);
  }

  async getTransaction(_txHash: string): Promise<TransactionReceipt> {
    throw new Error(`${this.family} chain connector is not yet implemented`);
  }

  async getRecentTransactions(_address: string, _limit?: number): Promise<TransactionReceipt[]> {
    throw new Error(`${this.family} chain connector is not yet implemented`);
  }
}

function stubHealthCheck(network: ChainNetwork, family: ChainFamily): NonEVMHealthCheck {
  return {
    healthy: false,
    latency: 0,
    network,
    family,
    message: `${family} connector not yet implemented`,
  };
}

export class CosmosConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }
  async healthCheck(): Promise<NonEVMHealthCheck> {
    return stubHealthCheck(this.network, this.family);
  }
}

export class PolkadotConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }
  async healthCheck(): Promise<NonEVMHealthCheck> {
    return stubHealthCheck(this.network, this.family);
  }
}

export class NearConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }
  async healthCheck(): Promise<NonEVMHealthCheck> {
    return stubHealthCheck(this.network, this.family);
  }
}

export class SuiConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }
  async healthCheck(): Promise<NonEVMHealthCheck> {
    return stubHealthCheck(this.network, this.family);
  }
}

export class AptosConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }
  async healthCheck(): Promise<NonEVMHealthCheck> {
    return stubHealthCheck(this.network, this.family);
  }
}

export class TonConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }
  async healthCheck(): Promise<NonEVMHealthCheck> {
    return stubHealthCheck(this.network, this.family);
  }
}

export class CardanoConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }
  async healthCheck(): Promise<NonEVMHealthCheck> {
    return stubHealthCheck(this.network, this.family);
  }
}

export class XrpConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }
  async healthCheck(): Promise<NonEVMHealthCheck> {
    return stubHealthCheck(this.network, this.family);
  }
}

export class StellarConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }
  async healthCheck(): Promise<NonEVMHealthCheck> {
    return stubHealthCheck(this.network, this.family);
  }
}

export class TronConnector extends BaseNonEVMConnector {
  constructor(network: ChainNetwork) {
    super(network);
  }
  async healthCheck(): Promise<NonEVMHealthCheck> {
    return stubHealthCheck(this.network, this.family);
  }
}

export function createNonEVMConnector(network: ChainNetwork): NonEVMConnector | null {
  const config = getNetworkConfig(network);

  switch (config.family) {
    case "cosmos":
      return new CosmosConnector(network);
    case "polkadot":
      return new PolkadotConnector(network);
    case "near":
      return new NearConnector(network);
    case "sui":
      return new SuiConnector(network);
    case "aptos":
      return new AptosConnector(network);
    case "ton":
      return new TonConnector(network);
    case "cardano":
      return new CardanoConnector(network);
    case "xrp":
      return new XrpConnector(network);
    case "stellar":
      return new StellarConnector(network);
    case "tron":
      return new TronConnector(network);
    default:
      return null;
  }
}

export function isNonEVMFamily(family: ChainFamily): boolean {
  return [
    "cosmos",
    "polkadot",
    "near",
    "sui",
    "aptos",
    "ton",
    "cardano",
    "xrp",
    "stellar",
    "tron",
  ].includes(family);
}

export function getNonEVMFamilies(): ChainFamily[] {
  return ["cosmos", "polkadot", "near", "sui", "aptos", "ton", "cardano", "xrp", "stellar", "tron"];
}
