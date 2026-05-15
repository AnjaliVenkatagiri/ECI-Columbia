import { ApiProperty } from '@nestjs/swagger';

export class InputDto {
  @ApiProperty()
  id: number;
  
  @ApiProperty()
  ciNumber: string;
  
  @ApiProperty()
  ansNumber: string;

  @ApiProperty()
  bookingNumber: string;

  @ApiProperty()
  loadingPort: string;
  
  @ApiProperty()
  dischargePort: string;

  @ApiProperty()
  crmInvQty:string;

  @ApiProperty()
  gtnInvQty:string;

  @ApiProperty()
  vesselName: string;

  @ApiProperty()
  typeOfShipment: string;

  // @ApiProperty()
  // idr: string;
  @ApiProperty()
  invoiceIssueDate: string;

  @ApiProperty()
  status: string;
}