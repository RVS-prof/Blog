import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { MinioService } from '../minio/minio.service';

@Injectable()
export class FilesService {
  constructor(private minioService: MinioService) {}

  async createFile(file: Express.Multer.File): Promise<string> {
    if (!file) throw new HttpException('Файл не загружен', HttpStatus.BAD_REQUEST);
    return this.minioService.uploadImage(file);
  }

  async getFileUrl(key: string): Promise<string> {
    return this.minioService.getImageUrl(key);
  }

  async deleteFile(key: string): Promise<void> {
    await this.minioService.deleteFile(key);
  }
}