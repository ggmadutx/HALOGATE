import SftpClient from 'ssh2-sftp-client';
import * as fs from 'fs';
import * as path from 'path';

interface SftpConnectionConfig {
  host: string;
  port: number;
  username: string;
  privateKey?: string;
  password?: string;
  readyTimeout?: number;
  retries?: number;
  retry_minTimeout?: number;
}

interface FileTransferResult {
  success: boolean;
  fileName: string;
  remotePath: string;
  bytesTransferred?: number;
  transferDuration?: number;
  error?: string;
}

interface BatchTransferResult {
  success: boolean;
  totalFiles: number;
  successfulTransfers: number;
  failedTransfers: number;
  results: FileTransferResult[];
  totalDuration: number;
}

interface SftpHealthCheckResult {
  healthy: boolean;
  host: string;
  port: number;
  connectionTime?: number;
  error?: string;
  checkedAt: Date;
}

class SftpClientService {
  private defaultTimeout = 30000;
  private defaultRetries = 3;

  async createConnection(config: SftpConnectionConfig): Promise<SftpClient> {
    const sftp = new SftpClient();
    
    const connectionConfig: any = {
      host: config.host,
      port: config.port || 22,
      username: config.username,
      readyTimeout: config.readyTimeout || this.defaultTimeout,
      retries: config.retries || this.defaultRetries,
      retry_minTimeout: config.retry_minTimeout || 2000,
    };

    if (config.privateKey) {
      connectionConfig.privateKey = config.privateKey;
    } else if (config.password) {
      connectionConfig.password = config.password;
    }

    await sftp.connect(connectionConfig);
    return sftp;
  }

  async uploadFile(
    config: SftpConnectionConfig,
    localPath: string,
    remotePath: string
  ): Promise<FileTransferResult> {
    const startTime = Date.now();
    let sftp: SftpClient | null = null;

    try {
      sftp = await this.createConnection(config);

      const remoteDir = path.dirname(remotePath);
      const dirExists = await sftp.exists(remoteDir);
      if (!dirExists) {
        await sftp.mkdir(remoteDir, true);
      }

      await sftp.put(localPath, remotePath);

      const stats = fs.statSync(localPath);
      const duration = Date.now() - startTime;

      return {
        success: true,
        fileName: path.basename(localPath),
        remotePath,
        bytesTransferred: stats.size,
        transferDuration: duration,
      };
    } catch (error) {
      return {
        success: false,
        fileName: path.basename(localPath),
        remotePath,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    } finally {
      if (sftp) {
        await sftp.end();
      }
    }
  }

  async uploadBuffer(
    config: SftpConnectionConfig,
    buffer: Buffer,
    remotePath: string,
    fileName: string
  ): Promise<FileTransferResult> {
    const startTime = Date.now();
    let sftp: SftpClient | null = null;

    try {
      sftp = await this.createConnection(config);

      const remoteDir = path.dirname(remotePath);
      const dirExists = await sftp.exists(remoteDir);
      if (!dirExists) {
        await sftp.mkdir(remoteDir, true);
      }

      await sftp.put(buffer, remotePath);
      const duration = Date.now() - startTime;

      return {
        success: true,
        fileName,
        remotePath,
        bytesTransferred: buffer.length,
        transferDuration: duration,
      };
    } catch (error) {
      return {
        success: false,
        fileName,
        remotePath,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    } finally {
      if (sftp) {
        await sftp.end();
      }
    }
  }

  async uploadMultipleFiles(
    config: SftpConnectionConfig,
    files: Array<{ localPath: string; remotePath: string }>
  ): Promise<BatchTransferResult> {
    const startTime = Date.now();
    const results: FileTransferResult[] = [];
    let successCount = 0;
    let failCount = 0;
    let sftp: SftpClient | null = null;

    try {
      sftp = await this.createConnection(config);

      for (const file of files) {
        const fileStartTime = Date.now();
        try {
          const remoteDir = path.dirname(file.remotePath);
          const dirExists = await sftp.exists(remoteDir);
          if (!dirExists) {
            await sftp.mkdir(remoteDir, true);
          }

          await sftp.put(file.localPath, file.remotePath);

          const stats = fs.statSync(file.localPath);
          results.push({
            success: true,
            fileName: path.basename(file.localPath),
            remotePath: file.remotePath,
            bytesTransferred: stats.size,
            transferDuration: Date.now() - fileStartTime,
          });
          successCount++;
        } catch (error) {
          results.push({
            success: false,
            fileName: path.basename(file.localPath),
            remotePath: file.remotePath,
            error: error instanceof Error ? error.message : 'Unknown error',
          });
          failCount++;
        }
      }

      return {
        success: failCount === 0,
        totalFiles: files.length,
        successfulTransfers: successCount,
        failedTransfers: failCount,
        results,
        totalDuration: Date.now() - startTime,
      };
    } catch (error) {
      return {
        success: false,
        totalFiles: files.length,
        successfulTransfers: successCount,
        failedTransfers: files.length - successCount,
        results,
        totalDuration: Date.now() - startTime,
      };
    } finally {
      if (sftp) {
        await sftp.end();
      }
    }
  }

  async healthCheck(config: SftpConnectionConfig): Promise<SftpHealthCheckResult> {
    const startTime = Date.now();
    let sftp: SftpClient | null = null;

    try {
      sftp = await this.createConnection({
        ...config,
        readyTimeout: 10000,
        retries: 1,
      });

      await sftp.list('/');

      return {
        healthy: true,
        host: config.host,
        port: config.port || 22,
        connectionTime: Date.now() - startTime,
        checkedAt: new Date(),
      };
    } catch (error) {
      return {
        healthy: false,
        host: config.host,
        port: config.port || 22,
        error: error instanceof Error ? error.message : 'Unknown error',
        checkedAt: new Date(),
      };
    } finally {
      if (sftp) {
        try {
          await sftp.end();
        } catch (e) {
        }
      }
    }
  }

  async listRemoteDirectory(
    config: SftpConnectionConfig,
    remotePath: string
  ): Promise<{ success: boolean; files?: string[]; error?: string }> {
    let sftp: SftpClient | null = null;

    try {
      sftp = await this.createConnection(config);
      const listing = await sftp.list(remotePath);
      
      return {
        success: true,
        files: listing.map(item => item.name),
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    } finally {
      if (sftp) {
        await sftp.end();
      }
    }
  }

  async deleteRemoteFile(
    config: SftpConnectionConfig,
    remotePath: string
  ): Promise<{ success: boolean; error?: string }> {
    let sftp: SftpClient | null = null;

    try {
      sftp = await this.createConnection(config);
      await sftp.delete(remotePath);
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    } finally {
      if (sftp) {
        await sftp.end();
      }
    }
  }
}

export const sftpClientService = new SftpClientService();
