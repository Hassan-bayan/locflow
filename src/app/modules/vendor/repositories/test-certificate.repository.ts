import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { TestCertificateEntity } from '../entities/test-certificate.entity';

@Injectable()
export class TestCertificateRepository extends BaseRepository<TestCertificateEntity> {
  constructor(
    @InjectModel(TestCertificateEntity)
    private readonly testCertificateModel: typeof TestCertificateEntity,
  ) {
    super(testCertificateModel);
  }
}
