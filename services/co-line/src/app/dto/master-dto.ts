import { ApiProperty } from '@nestjs/swagger';

export class MasterDto {
  @ApiProperty()
  id: number;
  
  @ApiProperty()
  country: string;
  
  @ApiProperty()
  style: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
 shortDescription: string;

 @ApiProperty()
 createdAt:string;
}