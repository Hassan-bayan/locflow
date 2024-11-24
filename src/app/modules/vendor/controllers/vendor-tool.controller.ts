import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Post,
  Put,
} from '@nestjs/common';
import { VendorToolService } from '../services/vendor-tool.service';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { AssignToolsToVendorDto } from '../dtos/assign-tool-vendor.dto';

@Controller('vendor-tools')
export class VendorToolController {
  constructor(private readonly vendorToolService: VendorToolService) {}

  @Post('/assign-tool')
  async assignTools(
    @GetUser() currentUser: CurrentUserDto,
    @Body() assignToolsToVendorDto: AssignToolsToVendorDto,
  ) {
    return await this.vendorToolService.assignToolsToVendor(
      currentUser,
      assignToolsToVendorDto,
    );
  }

  @Get(':vendorId/tools')
  async getVendorTools(
    @GetUser('tenantId') currentUser: CurrentUserDto,
    @Param('vendorId', new ParseIntPipe()) vendorId: number,
  ) {
    return await this.vendorToolService.getVendorTools(currentUser, vendorId);
  }
}
