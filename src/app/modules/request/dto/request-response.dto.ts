import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ITaskService } from '../entities/request.entity';
import { UserEntity } from '../../user/entities/user.entity';
import { RequestFileEntity } from '../entities/request-file.entity';

export class RequestResponseDto {
  @ApiProperty({ description: 'Request UUID' })
  uuid: string;

  @ApiProperty({ description: 'Request title' })
  title: string;

  @ApiPropertyOptional({ description: 'Request description' })
  description?: string;

  @ApiProperty({
    description: 'Request type',
    enum: ['vm', 'le', 'dtp'],
    example: 'vm',
  })
  requestType: string;

  @ApiProperty({
    description: 'Purpose of the request - why it is needed',
  })
  requestPurpose: string;

  @ApiProperty({
    description: 'Request status',
    enum: [
      'pending',
      'assigned',
      'in_progress',
      'review',
      'completed',
      'cancelled',
      'on_hold',
    ],
    example: 'pending',
  })
  status: string;

  @ApiProperty({
    description: 'Request priority',
    enum: ['low', 'medium', 'high', 'urgent'],
    example: 'medium',
  })
  priority: string;

  @ApiProperty({ description: 'Expected completion deadline' })
  deadlineDate: Date;

  @ApiPropertyOptional({ description: 'Expected Turnaround Time' })
  expectedTaT?: Date;

  @ApiProperty({ description: 'Task this request is related to' })
  taskId?: number;

  @ApiProperty({ description: 'Job this request is related to' })
  jobId?: number;

  @ApiPropertyOptional({
    description: 'Client information object containing client details',
    type: 'object',
  })
  clientInfo?: object;

  //   @ApiPropertyOptional({ description: 'Task details' })
  //   task?: TaskEntity;

  @ApiPropertyOptional({
    description: 'Array of task services with their details',
    type: 'array',
    items: { type: 'object' },
  })
  taskServices?: ITaskService[];

  @ApiPropertyOptional({
    description: 'Array of file attachments with URLs and directions',
    type: 'array',
    items: { type: 'object' },
  })
  files?: RequestFileEntity[];

  //   @ApiPropertyOptional({
  //     description: 'Array of user IDs assigned to this request',
  //     type: 'array',
  //     items: { type: 'string' },
  //   })
  //   people?: string[];

  @ApiPropertyOptional({
    description: 'Array of assigned users with their details',
    type: 'array',
    items: { type: 'object' },
  })
  assignedPeople?: UserEntity[];

  @ApiPropertyOptional({ description: 'Creation date' })
  createdAt?: Date;

  @ApiPropertyOptional({ description: 'Last update date' })
  updatedAt?: Date;

  constructor(partial: Partial<RequestResponseDto>) {
    Object.assign(this, partial);
  }

  static fromEntity(entity: any): RequestResponseDto {
    return new RequestResponseDto({
      uuid: entity.uuid,
      title: entity.title,
      description: entity.description,
      requestType: entity.requestType,
      requestPurpose: entity.requestPurpose,
      status: entity.status,
      priority: entity.priority,
      deadlineDate: entity.deadlineDate,
      expectedTaT: entity.expectedTaT,
      taskId: entity.taskId,
      jobId: entity.jobId,
      clientInfo: entity.clientInfo,
      //   task: entity.task,
      taskServices: entity.taskServices,
      files: entity.files,
      //   people: entity.people,
      assignedPeople: entity.assignedPeople,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    });
  }

  static fromEntities(entities: any[]): RequestResponseDto[] {
    return entities.map((entity) => RequestResponseDto.fromEntity(entity));
  }
}
