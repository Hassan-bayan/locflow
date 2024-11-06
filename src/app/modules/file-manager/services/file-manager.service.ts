import { Injectable } from '@nestjs/common';

@Injectable()
export class FileManagerService {
  findAll() {
    return `This action returns all fileManager`;
  }

  findOne(id: number) {
    return `This action returns a #${id} fileManager`;
  }

  remove(id: number) {
    return `This action removes a #${id} fileManager`;
  }
}
