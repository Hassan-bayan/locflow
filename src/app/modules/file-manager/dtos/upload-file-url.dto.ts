import { IsNotEmpty, IsNumber, IsUrl } from 'class-validator';

export class UploadFileFromUrl {
  @IsNotEmpty()
  @IsUrl()
  url: string;

  @IsNotEmpty()
  @IsNumber()
  folderId: number;
}
