import * as fs from 'fs/promises';

export class FileUtil {
  /**
   * @description check if exsists
   * @param filePath string
   * @returns boolean
   */
  static async isExists(filePath: string): Promise<boolean> {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  static async createFolder(path: string) {
    const checkFolder = await this.isExists(path);
    if (!checkFolder) {
      await fs.mkdir(path);
    }
  }
}
