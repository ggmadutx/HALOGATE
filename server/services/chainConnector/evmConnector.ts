/**
 * EVM Connector - Ethereum and EVM-compatible chain interactions
 *
 * Provides blockchain data fetching for Ethereum, Polygon, Arbitrum, Base, etc.
 */

import crypto from "crypto";
import type {
  ChainNetwork,
  ChainProvider,
  TransactionReceipt,
  TransactionLog,
  WalletBalance,
  TokenBalance,
  ContractInfo,
  BlockInfo,
  ChainEvidence,
} from "./types";
import { getProvidersForNetwork, getNetworkConfig } from "./chainConfigs";
import { logger } from "../../logger";
import { safeFetch } from "../../middleware/ssrfProtection";

interface JsonRpcResponse<T> {
  jsonrpc: string;
  id: number;
  result?: T;
  error?: {
    code: number;
    message: string;
  };
}

export class EVMConnector {
  private network: ChainNetwork;
  private providers: ChainProvider[];
  private currentProviderIndex: number = 0;
  private requestId: number = 1;

  constructor(network: ChainNetwork) {
    this.network = network;
    this.providers = getProvidersForNetwork(network);
    if (this.providers.length === 0) {
      throw new Error(`No providers configured for network: ${network}`);
    }
  }

  private getNextProvider(): ChainProvider {
    const provider = this.providers[this.currentProviderIndex];
    this.currentProviderIndex = (this.currentProviderIndex + 1) % this.providers.length;
    return provider;
  }

  private async rpcCall<T>(method: string, params: any[], retries: number = 2): Promise<T> {
    let lastError: Error | null = null;
    const FETCH_TIMEOUT_MS = 3000; // 3 second timeout per provider request

    for (let attempt = 0; attempt < retries * this.providers.length; attempt++) {
      const provider = this.getNextProvider();

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

        const response = await safeFetch(provider.endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: this.requestId++,
            method,
            params,
          }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data: JsonRpcResponse<T> = await response.json();

        if (data.error) {
          throw new Error(`RPC Error ${data.error.code}: ${data.error.message}`);
        }

        return data.result as T;
      } catch (error: any) {
        lastError = error;
        const msg = error.name === "AbortError" ? "Request timeout" : error.message;
        logger.warn(`[EVMConnector] Provider ${provider.id} failed: ${msg}, trying next...`);
        await new Promise((resolve) => setTimeout(resolve, 50 * (attempt + 1)));
      }
    }

    throw lastError || new Error("All providers failed");
  }

  private generateEvidenceHash(data: any): string {
    const json = JSON.stringify(data, Object.keys(data).sort());
    return crypto.createHash("sha256").update(json).digest("hex");
  }

  async getLatestBlockNumber(): Promise<number> {
    const result = await this.rpcCall<string>("eth_blockNumber", []);
    return parseInt(result, 16);
  }

  async getBlock(blockNumberOrHash: string | number): Promise<BlockInfo> {
    const blockParam =
      typeof blockNumberOrHash === "number"
        ? `0x${blockNumberOrHash.toString(16)}`
        : blockNumberOrHash;

    const block = await this.rpcCall<any>("eth_getBlockByNumber", [blockParam, false]);

    if (!block) {
      throw new Error(`Block not found: ${blockNumberOrHash}`);
    }

    const blockInfo: BlockInfo = {
      number: parseInt(block.number, 16),
      hash: block.hash,
      network: this.network,
      timestamp: new Date(parseInt(block.timestamp, 16) * 1000),
      parentHash: block.parentHash,
      transactionCount: block.transactions?.length || 0,
      gasUsed: block.gasUsed,
      gasLimit: block.gasLimit,
      baseFeePerGas: block.baseFeePerGas,
      miner: block.miner,
      evidenceHash: "",
      capturedAt: new Date(),
    };

    blockInfo.evidenceHash = this.generateEvidenceHash(blockInfo);
    return blockInfo;
  }

  async getBalance(address: string): Promise<WalletBalance> {
    const [balance, blockNumber] = await Promise.all([
      this.rpcCall<string>("eth_getBalance", [address, "latest"]),
      this.getLatestBlockNumber(),
    ]);

    const config = getNetworkConfig(this.network);
    const balanceWei = BigInt(balance);
    const balanceFormatted = (Number(balanceWei) / 1e18).toFixed(6);

    const walletBalance: WalletBalance = {
      address,
      network: this.network,
      balance: balanceWei.toString(),
      balanceFormatted,
      symbol: config.symbol,
      lastUpdated: new Date(),
      blockNumber,
      evidenceHash: "",
    };

    walletBalance.evidenceHash = this.generateEvidenceHash(walletBalance);
    return walletBalance;
  }

  async getTransaction(txHash: string): Promise<TransactionReceipt> {
    const [tx, receipt] = await Promise.all([
      this.rpcCall<any>("eth_getTransactionByHash", [txHash]),
      this.rpcCall<any>("eth_getTransactionReceipt", [txHash]),
    ]);

    if (!tx || !receipt) {
      throw new Error(`Transaction not found: ${txHash}`);
    }

    const block = await this.getBlock(parseInt(tx.blockNumber, 16));

    const logs: TransactionLog[] = (receipt.logs || []).map((log: any) => ({
      logIndex: parseInt(log.logIndex, 16),
      address: log.address,
      topics: log.topics,
      data: log.data,
    }));

    const transaction: TransactionReceipt = {
      hash: tx.hash,
      network: this.network,
      blockNumber: parseInt(tx.blockNumber, 16),
      blockHash: tx.blockHash,
      timestamp: block.timestamp,
      from: tx.from,
      to: tx.to,
      value: BigInt(tx.value || "0").toString(),
      gasUsed: BigInt(receipt.gasUsed || "0").toString(),
      gasPrice: BigInt(tx.gasPrice || "0").toString(),
      status: parseInt(receipt.status, 16) === 1 ? "success" : "failed",
      contractAddress: receipt.contractAddress || undefined,
      logs,
      rawData: { tx, receipt },
      evidenceHash: "",
      capturedAt: new Date(),
    };

    transaction.evidenceHash = this.generateEvidenceHash({
      hash: transaction.hash,
      network: transaction.network,
      blockNumber: transaction.blockNumber,
      from: transaction.from,
      to: transaction.to,
      value: transaction.value,
      status: transaction.status,
    });

    return transaction;
  }

  async getTransactionsByBlock(
    blockNumber: number,
    limit: number = 10,
  ): Promise<TransactionReceipt[]> {
    const block = await this.rpcCall<any>("eth_getBlockByNumber", [
      `0x${blockNumber.toString(16)}`,
      true,
    ]);

    if (!block || !block.transactions) {
      return [];
    }

    const transactions = block.transactions.slice(0, limit);
    const results: TransactionReceipt[] = [];

    for (const tx of transactions) {
      try {
        const receipt = await this.rpcCall<any>("eth_getTransactionReceipt", [tx.hash]);

        const logs: TransactionLog[] = (receipt?.logs || []).map((log: any) => ({
          logIndex: parseInt(log.logIndex, 16),
          address: log.address,
          topics: log.topics,
          data: log.data,
        }));

        const transaction: TransactionReceipt = {
          hash: tx.hash,
          network: this.network,
          blockNumber: parseInt(tx.blockNumber, 16),
          blockHash: tx.blockHash,
          timestamp: new Date(parseInt(block.timestamp, 16) * 1000),
          from: tx.from,
          to: tx.to,
          value: BigInt(tx.value || "0").toString(),
          gasUsed: receipt ? BigInt(receipt.gasUsed || "0").toString() : "0",
          gasPrice: BigInt(tx.gasPrice || "0").toString(),
          status: receipt ? (parseInt(receipt.status, 16) === 1 ? "success" : "failed") : "pending",
          contractAddress: receipt?.contractAddress || undefined,
          logs,
          rawData: { tx, receipt },
          evidenceHash: "",
          capturedAt: new Date(),
        };

        transaction.evidenceHash = this.generateEvidenceHash({
          hash: transaction.hash,
          network: transaction.network,
          blockNumber: transaction.blockNumber,
          from: transaction.from,
          to: transaction.to,
          value: transaction.value,
          status: transaction.status,
        });

        results.push(transaction);
      } catch (error: any) {
        logger.warn(`[EVMConnector] Failed to fetch tx ${tx.hash}: ${error.message}`);
      }
    }

    return results;
  }

  async getCode(address: string): Promise<ContractInfo> {
    const [code, balance] = await Promise.all([
      this.rpcCall<string>("eth_getCode", [address, "latest"]),
      this.getBalance(address),
    ]);

    const isContract = code !== "0x" && code !== "0x0" && code.length > 2;
    const bytecodeHash = isContract
      ? crypto.createHash("sha256").update(code).digest("hex")
      : undefined;

    const contractInfo: ContractInfo = {
      address,
      network: this.network,
      isContract,
      bytecode: isContract ? code : undefined,
      bytecodeHash,
      verified: false,
      evidenceHash: "",
      capturedAt: new Date(),
    };

    contractInfo.evidenceHash = this.generateEvidenceHash({
      address: contractInfo.address,
      network: contractInfo.network,
      isContract: contractInfo.isContract,
      bytecodeHash: contractInfo.bytecodeHash,
    });

    return contractInfo;
  }

  async getERC20Balance(walletAddress: string, tokenAddress: string): Promise<TokenBalance> {
    const balanceOfSignature = "0x70a08231";
    const paddedAddress = walletAddress.slice(2).toLowerCase().padStart(64, "0");
    const data = balanceOfSignature + paddedAddress;

    const [balanceHex, nameResult, symbolResult, decimalsResult] = await Promise.all([
      this.rpcCall<string>("eth_call", [{ to: tokenAddress, data }, "latest"]),
      this.rpcCall<string>("eth_call", [{ to: tokenAddress, data: "0x06fdde03" }, "latest"]).catch(
        (err) => {
          logger.debug("[EVMConnector] Failed to fetch token name:", err);
          return "0x";
        },
      ),
      this.rpcCall<string>("eth_call", [{ to: tokenAddress, data: "0x95d89b41" }, "latest"]).catch(
        (err) => {
          logger.debug("[EVMConnector] Failed to fetch token symbol:", err);
          return "0x";
        },
      ),
      this.rpcCall<string>("eth_call", [{ to: tokenAddress, data: "0x313ce567" }, "latest"]).catch(
        (err) => {
          logger.debug("[EVMConnector] Failed to fetch token decimals:", err);
          return "0x12";
        },
      ),
    ]);

    const balance = BigInt(balanceHex || "0");
    const decimals = parseInt(decimalsResult, 16) || 18;
    const balanceFormatted = (Number(balance) / Math.pow(10, decimals)).toFixed(6);

    let tokenName = "Unknown Token";
    let tokenSymbol = "UNKNOWN";

    try {
      if (nameResult && nameResult !== "0x" && nameResult.length > 66) {
        const nameLength = parseInt(nameResult.slice(66, 130), 16);
        const nameHex = nameResult.slice(130, 130 + nameLength * 2);
        tokenName = Buffer.from(nameHex, "hex").toString("utf8").replace(/\0/g, "");
      }
    } catch (err) {
      logger.debug("[EVMConnector] Failed to parse token name:", err);
    }

    try {
      if (symbolResult && symbolResult !== "0x" && symbolResult.length > 66) {
        const symbolLength = parseInt(symbolResult.slice(66, 130), 16);
        const symbolHex = symbolResult.slice(130, 130 + symbolLength * 2);
        tokenSymbol = Buffer.from(symbolHex, "hex").toString("utf8").replace(/\0/g, "");
      }
    } catch (err) {
      logger.debug("[EVMConnector] Failed to parse token symbol:", err);
    }

    const tokenBalance: TokenBalance = {
      address: walletAddress,
      network: this.network,
      tokenAddress,
      tokenName,
      tokenSymbol,
      tokenDecimals: decimals,
      balance: balance.toString(),
      balanceFormatted,
      lastUpdated: new Date(),
      evidenceHash: "",
    };

    tokenBalance.evidenceHash = this.generateEvidenceHash(tokenBalance);
    return tokenBalance;
  }

  async getGasPrice(): Promise<string> {
    const gasPrice = await this.rpcCall<string>("eth_gasPrice", []);
    return BigInt(gasPrice).toString();
  }

  async getChainId(): Promise<number> {
    const chainId = await this.rpcCall<string>("eth_chainId", []);
    return parseInt(chainId, 16);
  }

  async healthCheck(): Promise<{
    healthy: boolean;
    latency: number;
    blockNumber?: number;
    error?: string;
  }> {
    const start = Date.now();
    try {
      const blockNumber = await this.getLatestBlockNumber();
      return {
        healthy: true,
        latency: Date.now() - start,
        blockNumber,
      };
    } catch (error: any) {
      return {
        healthy: false,
        latency: Date.now() - start,
        error: error.message,
      };
    }
  }

  createEvidence(
    type: ChainEvidence["type"],
    subjectAddress: string | undefined,
    data: any,
    blockInfo: { blockNumber: number; blockHash: string; timestamp: Date },
  ): ChainEvidence {
    const dataHash = this.generateEvidenceHash(data);

    return {
      id: crypto.randomUUID(),
      type,
      network: this.network,
      subjectAddress,
      dataHash,
      blockAnchor: blockInfo,
      rawPayload: data,
      normalizedData: data,
      capturedAt: new Date(),
      capturedBy: "halogate-chain-connector",
    };
  }
}

export function createEVMConnector(network: ChainNetwork): EVMConnector {
  return new EVMConnector(network);
}
