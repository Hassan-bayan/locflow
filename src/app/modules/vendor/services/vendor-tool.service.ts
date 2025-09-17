import { BadRequestException, Injectable } from '@nestjs/common';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { AssignToolsToVendorDto } from '../dtos/assign-tool-vendor.dto';
import { VendorService } from '../vendor.service';
import { VendorToolRepository } from '../repositories/vendor-tool.repository';
import { Sequelize } from 'sequelize-typescript';
import { LookupRepository } from '../../setting/lookup/repositories/lookup.repository';
import { LookupTypeEnum } from '../../setting/lookup/enums/lookup.enum';
import { Op } from 'sequelize';
import { BaseService } from 'src/app/shared/classes/base-service';

@Injectable()
export class VendorToolService extends BaseService {
  constructor(
    private readonly vendorService: VendorService,
    private readonly lookupRepository: LookupRepository,
    private readonly vendorToolRepository: VendorToolRepository,
    private readonly sequelize: Sequelize,
  ) {
    super(vendorToolRepository);
  }

  private async validate(
    currentUser: CurrentUserDto,
    assignToolsToVendorDto: AssignToolsToVendorDto,
  ) {
    const { tenantId } = currentUser;
    const { toolIds } = assignToolsToVendorDto;
    await this.vendorService.findOneById(
      currentUser,
      assignToolsToVendorDto.vendorId,
    );

    const tools = await this.lookupRepository.findLookupsByIn({
      tenantId,
      lookupType: LookupTypeEnum.TOOL,
      id: {
        [Op.in]: assignToolsToVendorDto.toolIds,
      },
    });

    const toolsIds = tools.map((opt) => parseInt(`${opt.id}`));
    const notIn = toolIds.filter((opt) => !toolsIds.includes(opt));
    if (notIn.length > 0) {
      throw new BadRequestException(
        `Tools with ids: ${notIn.toString()} not found`,
      );
    }
  }

  async assignToolsToVendor(
    currentUser: CurrentUserDto,
    assignToolsToVendorDto: AssignToolsToVendorDto,
  ) {
    return this.sequelize.transaction(async () => {
      const { tenantId } = currentUser;
      const { toolIds, vendorId } = assignToolsToVendorDto;

      await this.validate(currentUser, assignToolsToVendorDto);

      const vendorToolAssociations = toolIds.map((tool) => ({
        tenantId,
        vendorId,
        toolId: tool,
      }));

      return await this.vendorToolRepository.bulkCreate(vendorToolAssociations);
    });
  }

  async getVendorTools(currentUser: CurrentUserDto) {
    const { tenantId } = currentUser;
    const tools = await this.vendorToolRepository.findAll({
      where: {
        // tenantId,
      },
      include: [{ association: 'tool' }],
    });

    return tools.map((vendorTool) => ({
      id: vendorTool.tool.id,
      name: vendorTool.tool.name,
    }));
  }
}
