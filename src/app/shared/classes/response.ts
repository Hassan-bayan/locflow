import { ApiProperty } from '@nestjs/swagger';

export class Response<T = any> {
  @ApiProperty({ example: true })
  success: boolean = true;

  @ApiProperty({ example: 'Success' })
  message: string;

  @ApiProperty({ example: {} })
  data: T;

  constructor(message: string, data: T = undefined) {
    this.message = message;
    this.data = data;
  }

  static responseData<T = any>(
    data: T = {} as T,
    message: string = 'success',
  ): Response<T> {
    return new Response<T>(message, data);
  }

  static response(message: string = 'success'): Response {
    return new Response(message);
  }
}
