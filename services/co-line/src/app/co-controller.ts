import {
  Controller,
  Post,
  Body,
  UnauthorizedException,
  UploadedFile,
  UseInterceptors,
  Res,
  HttpStatus,
  Get,
  Param,
  // Res,
} from '@nestjs/common';
import { columbiaService } from '../../../../services/co-line/src/app/co-service';
import * as fs from 'fs';
import { ApiTags, ApiBody } from '@nestjs/swagger';
import {
  ApproveInputIdReq,
  CommonResponseModel,
} from '../../../../libs/shared-models/src/index';
import { MasterDto } from './dto/master-dto';
import { InputDto } from './dto/input-dto';
import { FileInterceptor } from '@nestjs/platform-express';
// import { Express, Response } from 'express';
import { Response } from 'express';
import * as multer from 'multer';
import { FileFilterCallback, Multer } from 'multer';
import path from 'path';
import { createReadStream } from 'fs';


@ApiTags('col')
@Controller('col')
export class AuthController {
  constructor(private readonly gtnservice: columbiaService) {}

  @Post('/getInputData')
  async getInputData(): Promise<CommonResponseModel> {
    try {
      return this.gtnservice.getInputData();
    } catch (err) {
      throw err;
    }
  }

  // @Post('/uploadFileBot')
  // async uploadFileBot(): Promise<CommonResponseModel> {
  //   try {
  //     // console.log(req,'0000')
  //     return this.gtnservice.uploadFileBot();
  //   } catch (err) {
  //     console.log(err, '----');
  //   }
  // }

  @Post('/addInputData')
  async addInputData(@Body() req: any): Promise<CommonResponseModel> {
    try {
      console.log(req, '0000');
      return this.gtnservice.addInputData(req);
    } catch (err) {
      throw err;

      console.log(err, '----');
    }
  }

  @Post('/getDropdownData')
  async getDropdownData(): Promise<CommonResponseModel> {
    try {
      console.log('0000');
      return this.gtnservice.getDropdownData();
    } catch (err) {
      throw err;

      console.log(err, '----');
    }
  }

  // @Post('/getDropdownPortData')
  // async getDropdownPortData(@Body() req:any): Promise<CommonResponseModel> {
  //   try {
  //     console.log(req, 'hello1')
  //     // console.log(req,'0000')
  //     return this.gtnservice.getDropdownPortData(req);
  //   } catch (err) {
  //     console.log(err, '----');
  //   }
  // }

  @Post('/savePortAndCountryData')
  async savePortAndCountryData(@Body() req: any): Promise<CommonResponseModel> {
    try {
      console.log(req, 'hello1');
      // console.log(req,'0000')
      return this.gtnservice.savePortAndCountryData(req);
    } catch (err) {
      throw err;

      console.log(err, '----');
    }
  }

  @Post('/getDefaultData')
  async getDefaultData(@Body() req: any): Promise<CommonResponseModel> {
    try {
      console.log(req, 'hello1');
      // console.log(req,'0000')
      return this.gtnservice.getDefaultData(req);
    } catch (err) {
      throw err;

      console.log(err, '----');
    }
  }

  @Post('/getSelectedData')
  async getSelectedData(@Body() req: any): Promise<CommonResponseModel> {
    try {
      console.log(req, 'hello1');
      // console.log(req,'0000')
      return this.gtnservice.getSelectedData(req);
    } catch (err) {
      throw err;

      console.log(err, '----');
    }
  }

  // @Post('/columbiaGtn')
  // async columbiaGtn(@Body() req:any): Promise<void> {
  //   try {
  //     console.log(req, 'hello1')
  //     // console.log(req,'0000')
  //     return this.gtnservice.columbiaGtn(req);
  //   } catch (err) {
  //     console.log(err, '----');
  //   }
  // }

  @Post('/uploadFileBot')
  async uploadFileBot(): Promise<any> {
    try {
      return this.gtnservice.uploadFileBot();
    } catch (err) {
      console.log(err, '----');
    }
  }

  @Post('/downloadFileExcel')
  async downloadFileExcel(@Res() res: Response): Promise<any> {
    try {
      const result = await this.gtnservice.downloadFileExcel(res);
      // res.status(HttpStatus.BAD_REQUEST).json(result); // Remove this
    } catch (err) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        success: false,
        message: 'An unexpected error occurred.',
        error: (err as Error).message,
      });
    }
  }

  // @Post('fillFedexExcelTemplate')
  // @ApiBody({ type: slaIdDTO })
  // async fillFedexExcelTemplate(@Body() id: any, @Res() res: Response): Promise<void> {
  //   try {
  //     const result = await this.fileService.fillFedexExcelTemplate(id, res);

  //     res.status(HttpStatus.BAD_REQUEST).json(result);
  //   } catch (error) {
  //     res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
  //       success: false,
  //       message: 'An unexpected error occurred.',
  //       error: error.message,
  //     });
  //   }
  // }

  @Post('/callGtn')
  async callGtn(@Body() req: any): Promise<void> {
    try {
      console.log(req, 'hello1');
      // console.log(req,'0000')
      return this.gtnservice.callGtn(req);
    } catch (err) {
      console.log(err, '----');
    }
  }

  @Post('/getDropdownPortData')
  async getDropdownPortData(@Body() req: any): Promise<CommonResponseModel> {
    try {
      console.log(req, 'hello1');
      // console.log(req,'0000')
      return this.gtnservice.getDropdownPortData(req);
    } catch (err) {
      throw err;

      console.log(err, '----');
    }
  }

  @Post('/deleteRecord')
  async deleteRecord(@Body() req: any): Promise<any> {
    try {
      console.log(req.id, 'jbkjbkj');
      return this.gtnservice.deleteRecord(req);
    } catch (err) {
      console.log(err, '----');
    }
  }

  @Post('/deleteRecord1')
  async deleteRecord1(@Body() req: any): Promise<any> {
    try {
      console.log(req.id, 'jbkjbkj');
      return this.gtnservice.deleteRecord1(req);
    } catch (err) {
      console.log(err, '----');
    }
  }

  @Post('/')
  async downloadFile(@Body() body: { fileName: string }, @Res() res: Response) {
    const { fileName } = body;
    const filePath = path.join(
      __dirname,
      '..',
      '..',
      '..',
      'downloads',
      fileName
    ); // Adjust path as needed
    console.log(filePath, 'filePath');

    if (fs.existsSync(filePath)) {
      // Set the headers for the file download
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${fileName}"`
      );

      // Stream the file to the response
      const fileStream = fs.createReadStream(filePath);

      fileStream.on('error', (err) => {
        console.error('File stream error:', err);
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).send('Error reading file');
      });

      fileStream.pipe(res).on('finish', () => {
        console.log('File successfully streamed');
      });
    } else {
      res.status(HttpStatus.NOT_FOUND).send('File not found');
    }
  }

  // @Post('/handlePDFDownload')
  // async handlePDFDownload(@Body() req: any, @Res() res: Response) {
  //   try {
  //     const { ciNumber, type } = req;
  //     if (!ciNumber) {
  //       return res.status(HttpStatus.BAD_REQUEST).send('ciNumber is required');
  //     }

  //     // ? Always use project root so it works after deployment too
  //     const downloadDir = path.resolve(__dirname, '../../../downloads');

  //     // ? Build both paths
  //     const invPath = path.join(downloadDir, `${ciNumber}INV.pdf`);
  //     const plPath = path.join(downloadDir, `${ciNumber}PL.pdf`);

  //     console.log(`Checking files for CI: ${ciNumber}`);
  //     console.log('INV Path:', invPath);
  //     console.log('PL Path:', plPath);

  //     const invExists = fs.existsSync(invPath);
  //     const plExists = fs.existsSync(plPath);

  //     // No files found
  //     if (!invExists && !plExists) {
  //       console.log(`? No files found for CI: ${ciNumber}`);
  //       return res
  //         .status(HttpStatus.NOT_FOUND)
  //         .send('No INV or PL files found for this CI number');
  //     }

  //     // If neither type specified — return metadata for frontend
  //     if (!type) {
  //       const files: any[] = [];
  //       if (invExists) files.push({ type: 'INV', fileName: `${ciNumber}INV.pdf` });
  //       if (plExists) files.push({ type: 'PL', fileName: `${ciNumber}PL.pdf` });
  //       return res.status(HttpStatus.OK).json(files);
  //     }

  //     // ? If type is given, stream only that file
  //     const filePath = type === 'PL' ? plPath : invPath;
  //     if (!fs.existsSync(filePath)) {
  //       return res
  //         .status(HttpStatus.NOT_FOUND)
  //         .send(`${type} file not found for this CI number`);
  //     }

  //     console.log(`? Sending ${type} for CI: ${ciNumber}`);
  //     res.setHeader('Content-Type', 'application/pdf');
  //     res.setHeader(
  //       'Content-Disposition',
  //       `attachment; filename="${path.basename(filePath)}"`
  //     );

  //     const fileStream = fs.createReadStream(filePath);
  //     fileStream.pipe(res);
  //   } catch (err) {
  //     console.error('?? Error in handlePDFDownload:', err);
  //     res.status(HttpStatus.INTERNAL_SERVER_ERROR).send('Error downloading file');
  //   }
  // }

  @Post('/handlePDFDownload')
  async handlePDFDownload(@Body() req: any, @Res() res: Response) {
    try {
      const { ciNumber, type } = req;
      if (!ciNumber) {
        return res.status(HttpStatus.BAD_REQUEST).send('ciNumber is required');
      }

      const downloadDir = path.resolve(__dirname, '../../../downloads');
      const invPath = path.join(downloadDir, `${ciNumber}_INV.pdf`);
      const plPath = path.join(downloadDir, `${ciNumber}_PL.pdf`);

      if (!type) {
        console.log(`?? Metadata request for CI: ${ciNumber}`);
      } else {
        console.log(`?? Download request for CI: ${ciNumber}, Type: ${type}`);
      }

      const invExists = fs.existsSync(invPath);
      const plExists = fs.existsSync(plPath);

      if (!invExists && !plExists) {
        console.log(`? No files found for CI: ${ciNumber}`);
        return res
          .status(HttpStatus.NOT_FOUND)
          .send('No INV or PL files found for this CI number');
      }

      if (!type) {
        const files: any[] = [];
        if (invExists)
          files.push({ type: 'INV', fileName: `${ciNumber}INV.pdf` });
        if (plExists) files.push({ type: 'PL', fileName: `${ciNumber}PL.pdf` });
        console.log(
          `? Available files for CI ${ciNumber}:`,
          files.map((f) => f.type).join(', ')
        );
        return res.status(HttpStatus.OK).json(files);
      }

      const filePath = type === 'PL' ? plPath : invPath;
      if (!fs.existsSync(filePath)) {
        return res
          .status(HttpStatus.NOT_FOUND)
          .send(`${type} file not found for this CI number`);
      }

      console.log(`? Sending file: ${path.basename(filePath)}`);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${path.basename(filePath)}"`
      );

      const fileStream = fs.createReadStream(filePath);
      fileStream.pipe(res);
    } catch (err) {
      console.error('?? Error in handlePDFDownload:', err);
      res
        .status(HttpStatus.INTERNAL_SERVER_ERROR)
        .send('Error downloading file');
    }
  }

  // @Post('/saveExcelValuesToInput')
  // @UseInterceptors(FileInterceptor('file'))
  // async saveExcelValuesToInput(
  //   @UploadedFile() file: Express.Multer.File
  // ): Promise<CommonResponseModel> {
  //   try {
  //     // Pass the file buffer to the service
  //     return await this.gtnservice.saveExcelValuesToInput(file.buffer);
  //   } catch (err) {
  //     console.error('Error handling file upload:', err);
  //     return new CommonResponseModel(
  //       false,
  //       0,
  //       'Error handling file upload',
  //       err
  //     );
  //   }
  // }

  @Post('/saveExcelValuesToInput')
  @UseInterceptors(FileInterceptor('file'))
  async saveExcelValuesToInput(
    @UploadedFile() file: Express.Multer.File
  ): Promise<CommonResponseModel> {
    try {
      // Pass the file buffer to the service
      return await this.gtnservice.saveExcelValuesToInput(file.buffer);
    } catch (err) {
      console.error('Error handling file upload:', err);
      return new CommonResponseModel(
        false,
        0,
        'Error handling file upload',
        err
      );
    }
  }

  @Post('/getCiData')
  async getCiData(@Body() req: any): Promise<CommonResponseModel> {
    try {
      console.log('Received PO Data Request:', req);
      return this.gtnservice.getCiData(req);
    } catch (err) {
      console.error('Error in getCiData:', err);
      throw err;
    }
  }

  @Post('updateInputGtnStatus') // endpoint: /col/updateInputGtnStatus
  async updateInputGtnStatus(@Body() req: any) {
    try {
      const result = await this.gtnservice.updateInputGtnStatus(req);

      // Return a standard response
      return {
        status: true,
        message: 'Status updated successfully',
        data: result,
      };
    } catch (err) {
      console.error('Error updating GTN status:', err);
      return { status: false, message: 'Error updating status' };
    }
  }

  // GET ? http://localhost:3000/hm/order/451778/202603
  @Get('order/:orderNo/:seasonNo')
  async getHmOrder(
    @Param('orderNo') orderNo: string,
    @Param('seasonNo') seasonNo: string
  ) {
    const orderJson = await this.gtnservice.fetchOrderDetails(
      orderNo,
      seasonNo
    );
    const finalJson = await this.gtnservice.mapApiResponseToPackageFields(
      orderJson
    );

    return {
      status: true,
      message: 'Order mapped successfully',
      data: finalJson,
    };
  }
}
