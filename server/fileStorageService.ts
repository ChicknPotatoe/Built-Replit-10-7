import { ObjectStorageService } from "./objectStorage";
import fs from "fs/promises";
import path from "path";

const storage = new ObjectStorageService();

export class FileStorageService {
  /**
   * Uploads a file to object storage and removes the local temporary file
   */
  static async uploadFile(localPath: string, originalName: string, category: string = 'general'): Promise<string> {
    try {
      const fileName = `${Date.now()}-${path.basename(localPath)}`;
      const destination = `public/uploads/${category}/${fileName}`;
      
      const fileBuffer = await fs.readFile(localPath);
      await storage.putObject(destination, fileBuffer, {
        contentType: this.getMimeType(originalName)
      });
      
      // Cleanup local file
      await fs.unlink(localPath).catch(err => console.error("Failed to unlink local file:", err));
      
      // Return the public URL (mocked based on search paths if needed, 
      // but for Replit Object Storage we usually reference by bucket path or signed URL)
      // For this implementation, we return the path within the bucket
      return destination;
    } catch (error) {
      console.error("File upload to Object Storage failed:", error);
      throw error;
    }
  }

  private static getMimeType(fileName: string): string {
    const ext = path.extname(fileName).toLowerCase();
    const mimeTypes: Record<string, string> = {
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.wav': 'audio/wav',
      '.mp3': 'audio/mpeg',
      '.webm': 'audio/webm'
    };
    return mimeTypes[ext] || 'application/octet-stream';
  }
}
