import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, Like, In } from 'typeorm';
import { unlink } from 'fs';
import {
  ColumbiaInputEntity,
  DropdownColumbiaEntity,
} from './entity/input-entity';
import { promises as fsPromises } from 'fs';
import * as fs from 'fs';
import axios from 'axios';
import pdfParse from 'pdf-parse';
import puppeteer from 'puppeteer';
import * as XLSX from 'XLSX';
import * as ExcelJS from 'exceljs';
import { Response } from 'express';

import {
  ApproveInputIdReq,
  CommonResponseModel,
  StatusEnum,
} from '../../../../libs/shared-models/src';
import path, { resolve } from 'path';
import { InputDto } from './dto/input-dto';
import { error } from 'console';

@Injectable()
export class columbiaService {
  constructor(
    @InjectRepository(ColumbiaInputEntity)
    private inputRepo: Repository<ColumbiaInputEntity>,
    @InjectRepository(DropdownColumbiaEntity)
    private dropRepo: Repository<DropdownColumbiaEntity>
  ) { }

  async getSelectedData(req: any): Promise<CommonResponseModel> {
    try {
      // console.log('999999');
      // const data = await this.masterRepo.find()
      let query = `SELECT * FROM columbia_input_entity WHERE id IN (${req.ids.join(
        ','
      )})`;
      const save = await this.inputRepo.query(query);
      if (save.length) {
        return new CommonResponseModel(true, 1, 'Data retireved', save);
      } else {
        return new CommonResponseModel(false, 0, 'No Data');
      }
    } catch (err) {
      throw err;
    }
  }

  async getInputData(): Promise<CommonResponseModel> {
    try {
      console.log('999999');
      // const data = await this.masterRepo.find()
      let query = `SELECT * FROM columbia_input_entity WHERE is_active = 1`;
      const save = await this.inputRepo.query(query);
      if (save.length) {
        return new CommonResponseModel(true, 1, 'Data retireved', save);
      } else {
        return new CommonResponseModel(false, 0, 'No Data');
      }
    } catch (err) {
      throw err;
    }
  }


  async savePortAndCountryData(req: any): Promise<CommonResponseModel> {
    try {
      console.log(
        '999999sssssssss',
        req.req[0],
        req.req1[0],
        req.req.length,
        req.req1.length,
        req.req
      );
      for (let i = 0; i < req.req.length; i++) {
        console.log(
          req.req[i],
          ' ',
          req.req[i].port,
          ' ',
          req.req[i].country,
          ' ',
          i,
          'hello'
        );
        const sql = `UPDATE columbia_input_entity
    SET frezze='FREZZE', country = '${req.req[i].country}', loading_port = '${req.req[i].port}', discharge_port = '${req.req1[i].port}', country_discharge = '${req.req1[i].country}'
    WHERE id='${req.req[i].id}'`;

        const save = await this.dropRepo.query(sql);
      }

      //     for(let i = 0; i<req.req.length; i++){
      // console.log(req.req[i].port)
      //     }

      return new CommonResponseModel(true, 1, 'Data saved');
    } catch (err) {
      return new CommonResponseModel(false, 0, 'No Data');
    }
  }

  async getDropdownPortData(req: any): Promise<CommonResponseModel> {
    try {
      console.log('999999', req);

      // const save = await this.dropRepo.find({ country: req.country })
      // console.log(save, 'save')

      const sql = `SELECT * FROM dropdown_columbia WHERE country='${req.country}'`;
      // const sql = `SELECT id AS id, port AS port, DISTINCT(country) AS country FROM dropdown_columbia HAVING COUNT(DISTINCT country) > 1`;
      const save = await this.dropRepo.query(sql);
      console.log(save, 'save');

      if (save.length) {
        return new CommonResponseModel(true, 1, 'Data retireved', save);
      } else {
        return new CommonResponseModel(false, 0, 'No Data');
      }
    } catch (err) {
      throw err;
    }
  }

  // async updateInputGtnStatus(
  //   req: ApproveInputIdReq
  // ): Promise<CommonResponseModel> {
  //   try {
  //     if (!req.id || !req.id.length) {
  //       return new CommonResponseModel(false, 0, 'No IDs provided');
  //     }

  //     // Fetch all records with FAILED status
  //     const records = await this.inputRepo.findBy({
  //       id: In(req.id),
  //       status: StatusEnum.FAILED,
  //     });

  //     if (!records.length) {
  //       return new CommonResponseModel(
  //         false,
  //         0,
  //         'No FAILED records found for given IDs'
  //       );
  //     }

  //     // Update status from FAILED → OPEN
  //     const updatedRecords: ColumbiaInputEntity[] = [];
  //     for (const record of records) {
  //       record.status = StatusEnum.OPEN;
  //       record.remarks = '';
  //       await this.inputRepo.save(record);
  //       updatedRecords.push(record);
  //     }

  //     const updatedIds = updatedRecords.map((r) => r.id);
  //     return new CommonResponseModel(
  //       true,
  //       1,
  //       'Records moved to OPEN successfully',
  //       updatedIds
  //     );
  //   } catch (err) {
  //     console.error('Error updating GTN status:', err);
  //     return new CommonResponseModel(false, 0, 'Failed to update records');
  //   }
  // }
  async updateInputGtnStatus(
    req: ApproveInputIdReq
  ): Promise<CommonResponseModel> {
    try {
      if (!req.id || !req.id.length) {
        return new CommonResponseModel(
          false,
          0,
          'No IDs provided'
        );
      }

      // Fetch FAILED records
      const records = await this.inputRepo.find({
        where: {
          id: In(req.id),
          status: StatusEnum.FAILED,
        },
      });

      if (!records.length) {
        return new CommonResponseModel(
          false,
          0,
          'No FAILED records found for given IDs'
        );
      }

      // Update records
      // records.forEach((record) => {
      //   record.remarks = ''; // or ''
      //   record.status = StatusEnum.OPEN;
      // });
      // console.log('Before Save =>', records);

      records.forEach((record) => {
        const remark = record.remarks?.trim().toLowerCase();

        if (remark !== 'price mismatch - validated') {
          record.remarks = '';
        }

        record.status = StatusEnum.OPEN;
      });

      // Save all at once
      await this.inputRepo.save(records);
      console.log('After Save =>', records);
      console.log(
        records.map((r) => ({
          id: r.id,
          status: r.status,
          remarks: r.remarks,
        }))
      );

      return new CommonResponseModel(
        true,
        1,
        'Records moved to OPEN successfully',
        records.map((r) => r.id)
      );
    } catch (err) {
      console.error('Error updating GTN status:', err);

      return new CommonResponseModel(
        false,
        0,
        'Failed to update records'
      );
    }
  }
  async getDefaultData(req: any): Promise<CommonResponseModel> {
    try {
      console.log('999999', req);

      // const save = await this.dropRepo.find({ country: req.country })
      // console.log(save, 'save')

      const sql = `SELECT * FROM columbia_input_entity WHERE country_discharge='${req.country}' AND is_active=1`;
      // const sql = `SELECT id AS id, port AS port, DISTINCT(country) AS country FROM dropdown_columbia HAVING COUNT(DISTINCT country) > 1`;
      const save = await this.inputRepo.query(sql);
      console.log(save, 'save');

      if (save.length) {
        return new CommonResponseModel(true, 1, 'Data retireved', save);
      } else {
        return new CommonResponseModel(false, 0, 'No Data');
      }
    } catch (err) {
      throw err;
    }
  }

  async getDropdownData(): Promise<CommonResponseModel> {
    try {
      console.log('999999');
      // const data = await this.masterRepo.find()
      // let query = `SELECT * FROM columbia_input_entity WHERE is_active = 1`;

      const distinctCountries = await this.dropRepo
        .createQueryBuilder('drop')
        .select('DISTINCT drop.country')
        .getRawMany();

      if (distinctCountries.length) {
        return new CommonResponseModel(
          true,
          1,
          'Data retireved',
          distinctCountries
        );
      } else {
        return new CommonResponseModel(false, 0, 'No Data');
      }
    } catch (err) {
      throw err;
    }
  }

  async deleteRecord1(req: any): Promise<CommonResponseModel> {
    console.log(req.id, req, 'idddd');
    try {
      const update = await this.inputRepo.update(
        { id: req.id },
        { isActive: false }
      );

      return new CommonResponseModel(true, 1, 'Record deleted successfully');
    } catch (error) {
      return new CommonResponseModel(false, 0, 'Something went wrong while');
    }
  }
  // async deleteRecord1(req: any): Promise<CommonResponseModel> {
  //   console.log(req.id, req, 'idddd');
  //   try {
  //     const update = await this.inputRepo.update(
  //       { id: req.id },
  //       { isActive: false }
  //     );

  //     return new CommonResponseModel(true, 1, 'Record deleted successfully');
  //   } catch (error) {
  //     return new CommonResponseModel(false, 0, 'Something went wrong while');
  //   }
  // }

  async deleteRecord(req: any): Promise<CommonResponseModel> {
    console.log(req.id, req, 'idddd');
    const update = await this.inputRepo.update(
      { id: req.id },
      { isActive: false }
    );
    const sql = `SELECT * FROM columbia_input_entity WHERE id=${req.id}`;
    const data = await this.inputRepo.query(sql);
    console.log(data, 'updatekjkb');
    data[0].ci;

    const folderPath = path.join(__dirname, '../../../IN & PL/');
    const filePath = path.join(folderPath, `${data[0].po}IN.pdf`);
    const filePath1 = path.join(folderPath, `${data[0].po}PL.pdf`);
    try {
      fs.unlinkSync(filePath);
      fs.unlinkSync(filePath1);
      console.log(`File ${filePath} deleted successfully.`);
    } catch (err) {
      console.error(`Error deleting file ${filePath}:`, err);
    }

    if (update.affected)
      return new CommonResponseModel(true, 1, 'Record deleted successfully');
    return new CommonResponseModel(false, 0, 'Something went wrong while');
  }

  async deleteSelectedCheckData(req: any): Promise<CommonResponseModel> {
    console.log(req, 'idddd');
    try {
      // const sql = `SELECT * FROM input_entity WHERE id IN (${req})`;
      const sql = `UPDATE input_entity SET columbia_input_entity = '0' WHERE id IN (${req})`;
      const data = await this.inputRepo.query(sql);
      return new CommonResponseModel(
        true,
        1,
        'Record deleted successfully',
        data
      );
    } catch (error) {
      return new CommonResponseModel(false, 0, 'Something went wrong while');
    }
  }

  // async addInputData(req: InputDto): Promise<CommonResponseModel> {
  //   try {
  //     console.log(req, '999999');
  //     const entity = new ColumbiaInputEntity();
  //     entity.ciNumber = req.ciNumber;
  //     entity.ansNumber = req.ansNumber;
  //     entity.bookingNumber = req.bookingNumber;
  //     entity.loadingPort = req.loadingPort;
  //     entity.dischargePort = req.dischargePort;
  //     entity.vesselName = req.vesselName;
  //     entity.typeOfShipment = req.typeOfShipment;
  //     entity.idr = req.idr;
  //     entity.status = req.status;
  //     const data = await this.inputRepo.save(entity);
  //     if (data) {
  //       return new CommonResponseModel(true, 1, 'Created Successfully', data);
  //     } else {
  //       return new CommonResponseModel(false, 0, 'No Data');
  //     }
  //   } catch (err) {
  //     throw err;
  //   }
  // }
  async addInputData(req: InputDto): Promise<CommonResponseModel> {
    try {
      console.log(req, '999999');
      const entity = new ColumbiaInputEntity();
      entity.ciNumber = req.ciNumber;
      entity.ansNumber = req.ansNumber;
      entity.bookingNumber = req.bookingNumber;
      entity.vesselName = req.vesselName;
      entity.dischargePort = req.dischargePort;
      entity.loadingPort = req.loadingPort;
      entity.typeOfShipment = req.typeOfShipment;
      entity.crmInvQty = req.crmInvQty;
      // entity.idr = req.idr;
      // entity.invoiceIssueDate = req.invoiceIssueDate;
      if (req.invoiceIssueDate) {
        const date = new Date(req.invoiceIssueDate);

        if (!isNaN(date.getTime())) {
          entity.invoiceIssueDate = date;
        }
      }

      entity.status = req.status;
      const data = await this.inputRepo.save(entity);
      if (data) {
        return new CommonResponseModel(true, 1, 'Created Successfully', data);
      } else {
        return new CommonResponseModel(false, 0, 'No Data');
      }
    } catch (err) {
      throw err;
    }
  }

  // async saveExcelValuesToInput(
  //   fileBuffer: Buffer
  // ): Promise<CommonResponseModel> {
  //   try {
  //     // Convert buffer to string if necessary and then to workbook
  //     const workbook = XLSX.read(fileBuffer, { type: 'buffer' });

  //     // Assuming the first sheet is the one you want
  //     const sheetName = workbook.SheetNames[0];
  //     const worksheet = workbook.Sheets[sheetName];

  //     // Convert the worksheet to JSON
  //     const jsonData = XLSX.utils.sheet_to_json(worksheet);

  //     const saveData: ColumbiaInputEntity[] = [];
  //     // for (const rec of jsonData) {
  //     //   const entity = new ColumbiaInputEntity();
  //     //   entity.ciNumber = rec['CI Number'];
  //     //   entity.ansNumber = rec['ASN Number'];
  //     //   entity.bookingNumber = rec['Booking Number'];
  //     //   entity.loadingPort = rec['Loading Port (City Code)'];
  //     //   entity.dischargePort = rec['Discharge Port (City Code)'];
  //     //   entity.vesselName = rec['Vessel Name'];
  //     //   entity.typeOfShipment = rec['Type of Shipment'];
  //     //   // entity.idr = rec['IDR'];
  //     //   // entity.invoiceIssueDate = rec['Invoice Issue Date'] || null;
  //     //   const excelDate = rec['Invoice Issue Date'];
  //     //   if (excelDate) {
  //     //     if (!isNaN(excelDate)) {
  //     //       // Excel stores dates as days since Jan 1, 1900
  //     //       const jsDate = new Date((excelDate - 25569) * 86400 * 1000);
  //     //       entity.invoiceIssueDate = jsDate;
  //     //     } else {
  //     //       // If it's already a proper date string
  //     //       const parsedDate = new Date(excelDate);
  //     //       entity.invoiceIssueDate = isNaN(parsedDate.getTime()) ? null : parsedDate;
  //     //     }
  //     //   } else {
  //     //     entity.invoiceIssueDate = null;
  //     //   }
  //     //   saveData.push(entity);
  //     // }
  //     for (const rec of jsonData as any[]) {
  //       const entity = new ColumbiaInputEntity();

  //       entity.ciNumber = rec['CI Number'];
  //       entity.ansNumber = rec['ASN Number'];
  //       entity.bookingNumber = rec['Booking Number'];
  //       entity.loadingPort = rec['Loading Port (City Code)'];
  //       entity.dischargePort = rec['Discharge Port (City Code)'];
  //       entity.vesselName = rec['Vessel Name'];
  //       entity.typeOfShipment = rec['Type of Shipment'];
  //       entity.crmInvQty = rec['CRM Inv Qty'];

  //       const excelDate = rec['Invoice Issue Date'];

  //       // if (excelDate) {
  //       //   if (!isNaN(excelDate)) {
  //       //     // Excel stores dates as days since Jan 1, 1900
  //       //     const jsDate = new Date((excelDate - 25569) * 86400 * 1000);
  //       //     entity.invoiceIssueDate = jsDate;
  //       //   } else {
  //       //     // If it's already a proper date string
  //       //     const parsedDate = new Date(excelDate);
  //       //     entity.invoiceIssueDate = isNaN(parsedDate.getTime())
  //       //       ? null
  //       //       : parsedDate;
  //       //   }
  //       // } else {
  //       //   entity.invoiceIssueDate = null;
  //       // }
  //       if (excelDate) {
  //         if (!isNaN(excelDate)) {
  //           // Excel stores dates as days since Jan 1, 1900
  //           const jsDate = new Date((excelDate - 25569) * 86400 * 1000);
  //           entity.invoiceIssueDate = jsDate;
  //         } else {
  //           // If it's already a proper date string
  //           const parsedDate = new Date(excelDate);

  //           if (!isNaN(parsedDate.getTime())) {
  //             entity.invoiceIssueDate = parsedDate;
  //           }
  //         }
  //       }

  //       saveData.push(entity);
  //     }

  //     const data = await this.inputRepo.save(saveData);
  //     console.log(data, '000066666666666666');

  //     if (data) {
  //       return new CommonResponseModel(true, 1, 'Uploaded successfully', data);
  //     } else {
  //       return new CommonResponseModel(false, 0, 'Failed to create', []);
  //     }
  //   } catch (err) {
  //     console.error('Error reading or processing the file:', err);
  //     return new CommonResponseModel(
  //       false,
  //       0,
  //       'Error reading or processing the file',
  //       err
  //     );
  //   }
  // }

  // Function to process PDF files
  async saveExcelValuesToInput(
    fileBuffer: Buffer
  ): Promise<CommonResponseModel> {

    try {

      const workbook = XLSX.read(fileBuffer, { type: 'buffer' });

      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      const saveData: ColumbiaInputEntity[] = [];

      const duplicateRecords: string[] = [];

      let uploadedCount = 0;

      for (const [index, rec] of (jsonData as any[]).entries()) {

        const asnNumber = String(
          rec['ASN Number'] || ''
        ).trim();

        const bookingNumber = String(
          rec['Booking Number'] || ''
        ).trim();

        // ======================================================
        // CHECK DUPLICATE IN DB
        // ======================================================

        const alreadyExists = await this.inputRepo.findOne({
          where: {
            ansNumber: asnNumber,
            bookingNumber: bookingNumber,
          },
        });

        // ======================================================
        // IF EXISTS -> STORE MESSAGE & SKIP
        // ======================================================

        if (alreadyExists) {

          duplicateRecords.push(
            `• Booking Number (${bookingNumber}) already exists`
          );

          continue;
        }

        // ======================================================
        // CREATE ENTITY
        // ======================================================

        const entity = new ColumbiaInputEntity();

        entity.ciNumber = String(
          rec['CI Number'] || ''
        ).trim();

        entity.ansNumber = asnNumber;

        entity.bookingNumber = bookingNumber;

        entity.vesselName = String(
          rec['Vessel Name'] || ''
        ).trim();

        entity.typeOfShipment = String(
          rec['Type of Shipment'] || ''
        ).trim();

        entity.loadingPort = String(
          rec['Loading Port (City Code)'] || ''
        ).trim();

        entity.dischargePort = String(
          rec['Discharge Port (City Code)'] || ''
        ).trim();

        entity.crmInvQty = String(
          rec['CRM Inv Qty'] || ''
        ).trim();

        // ======================================================
        // DATE
        // ======================================================

        const excelDate = rec['Invoice Issue Date'];

        if (excelDate) {

          if (!isNaN(excelDate)) {

            const jsDate = new Date(
              (excelDate - 25569) * 86400 * 1000
            );

            entity.invoiceIssueDate = jsDate;

          } else {

            const parsedDate = new Date(excelDate);

            entity.invoiceIssueDate = isNaN(parsedDate.getTime())
              ? new Date('2026-04-08')
              : parsedDate;
          }

        } else {

          entity.invoiceIssueDate = new Date('2026-04-08');
        }

        saveData.push(entity);

        uploadedCount++;
      }

      // ======================================================
      // SAVE NON-DUPLICATE RECORDS
      // ======================================================

      if (saveData.length > 0) {
        await this.inputRepo.save(saveData);
      }

      // ======================================================
      // RESPONSE
      // ======================================================

      if (duplicateRecords.length > 0) {

        return new CommonResponseModel(
          true,
          1,
          `${uploadedCount} record(s) uploaded successfully.\n\n${duplicateRecords.join('\n')}`,
          []
        );
      }

      return new CommonResponseModel(
        true,
        1,
        `${uploadedCount} record(s) uploaded successfully`,
        []
      );

    } catch (err: any) {

      console.error('Upload Error:', err);

      return new CommonResponseModel(
        false,
        0,
        err?.message || 'Excel upload failed',
        []
      );
    }
  }

  async downloadPdf(
    pdfUrl: string,
    fileName: string,
    cookies: any[]
  ): Promise<void> {
    try {
      // Define output directories and paths
      const downloadDir = path.join(__dirname, '../../../downloads');
      // const moveDir = path.join(__dirname, '../../../modified_pdf');
      // const downloadDir = 'D:\\DIGITAL SIGN(INV&PL)';

      // Ensure the download and move directories exist
      if (!fs.existsSync(downloadDir)) {
        fs.mkdirSync(downloadDir, { recursive: true });
      }
      // if (!fs.existsSync(moveDir)) {
      //   fs.mkdirSync(moveDir, { recursive: true });
      // }

      const downloadPath = path.join(downloadDir, fileName);
      // const movePath = path.join(moveDir, fileName);

      // Prepare headers for the request
      const headers = {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36',
        Accept: 'application/pdf',
        Referer: 'https://network.infornexus.com/',
        Cookie: cookies
          .map((cookie) => `${cookie.name}=${cookie.value}`)
          .join('; '),
      };

      // Download the PDF
      const response = await axios.get(pdfUrl, {
        headers,
        responseType: 'arraybuffer',
      });
      if (response.status === 200) {
        fs.writeFileSync(downloadPath, new Uint8Array(response.data));
        console.log('PDF downloaded and saved as:', downloadPath);

        // Move the PDF to the modified_pdf folder
        // fs.renameSync(downloadPath, movePath);
        // console.log('PDF moved to:', movePath);

        // Extract text from the PDF in the modified_pdf folder
        const data = await pdfParse(fs.readFileSync(downloadPath));
        // console.log('Extracted Text:', data.text);

        await new Promise((resolve) => setTimeout(resolve, 5000));
      } else {
        console.error('Failed to download PDF:', response.status);
      }
    } catch (error) {
      console.error('Error while downloading or processing PDF:', error);
    }
  }

  // gtn function
  async columbiaGtn(
    boNo: any,
    ciNo: any,
    ansNo: any,
    loadPort: any,
    loadPortCountry: any,
    dischargePort: any,
    dischargePortCountry: any,
    vesselName: any,
    typeShip: any,
    idr: any,
    invoiceIssueDate: any,
    crmInvQty: any
  ) {
    // console.log(req, 'reeq', req.boNo[0]);
    // for (let i = 0; i < req.boNo.length; i++) {
    // console.log(req.coNo[i], ' |||||| ', req.boNo[i]);
    const browser = await puppeteer.launch({ headless: true });
    // const browser = await puppeteer.launch({
    //   headless: true, // Run in headless mode
    //   args: ['--no-sandbox', '--disable-setuid-sandbox'], // Useful flags for Docker or CI environments
    // });
    const page = await browser.newPage();
    await page.setViewport({ width: 1000, height: 600 });
    let pdfUrlPL = null;
    let pdfUrlINV = null;
    try {
      await page.goto('https://network.infornexus.com/login');
      // Log in
      await page.type('input[name="userid"]', 'balaji.pandu@shahi');
      await page.type('input[name="uPassword"]', 'Sepl@12b2026');
      await page.click('input#loginButton');
      await new Promise((resolve) => setTimeout(resolve, 5000));
      await page.click('#submitbutton');
      await new Promise((resolve) => setTimeout(resolve, 3000));

      //PL downloadin*********************************************************************
      // Navigate to applications and invoice options for Packing List
      await page.waitForSelector('#navmenu__applications', { visible: true });
      await page.click('#navmenu__applications');
      console.log('Logged in');
      await page.waitForSelector('#navmenu__inprogresspackinglists', {
        visible: true,
      });
      await page.click('#navmenu__inprogresspackinglists');
      await new Promise((resolve) => setTimeout(resolve, 5000));
      // Enter the booking number and apply filter for Packing List
      const inputSelector =
        '#fixed-outer-filter-content > div > div > div.expanded-builder-panel-wrapper > div > div:nth-child(2) > span > span.has1values > span > input';
      await page.waitForSelector(inputSelector, { visible: true });
      // await page.type(inputSelector1, 'MAA2091799'); //take booking number
      await page.type(inputSelector, boNo);
      await page.click(
        '#fixed-outer-filter-content > div > div > div.expanded-builder-panel-wrapper > span > button.btn.btn-primary'
      );
      await new Promise((resolve) => setTimeout(resolve, 3000));
      await page.setRequestInterception(true);
      page.on('request', (request) => {
        const url = request.url();
        if (url.includes('PackingManifestPDF.jsp')) {
          pdfUrlPL = url;
          console.log('Captured Packing List PDF URL:', pdfUrlPL);
        }
        if (url.includes('CommercialInvoicePDF.jsp')) {
          pdfUrlINV = url;
          console.log('Captured Invoice PDF URL:', pdfUrlINV);
        }
        request.continue();
      });
      await new Promise((resolve) => setTimeout(resolve, 3000));
      try {
        // Wait for the table element to be present
        const tableSelector =
          '#active > div > span > div > div > div.flexresults.hoverFocuses.singleFocus > table';
        await page.waitForSelector(tableSelector, { visible: true });

        // Check if the table contains "No Results"**********
        const noResultsSelector = 'table tbody tr.noresults';
        const noResults = await page.$(noResultsSelector);

        if (noResults) {
          console.log('No Results found for 1111', boNo);
          return {
            status: 'FAILED',
            ciNo,
            remarks: "PL is not available.",
          };
        }
        // Extract data from the table
        const rows = await page.evaluate(() => {
          const tableRows = Array.from(
            document.querySelectorAll('table tbody tr')
          );
          return tableRows.map((row) => {
            const packingListStatus = (
              row.querySelector('td:nth-child(3) span') as HTMLElement
            )?.innerText.trim();

            const issueDate = (
              row.querySelector('td:nth-child(4) span') as HTMLElement
            )?.innerText.trim();
            return { issueDate, packingListStatus };
          });
        });

        const row = rows.find(({ issueDate }) => issueDate);

        if (
          row &&
          row.issueDate &&
          row.packingListStatus?.toLowerCase() === 'active'
        ) {
          console.log('Packing List Status:', row.packingListStatus);
          console.log('Invoice Issue Date:', row.issueDate);
          console.log('--------------------');
        } else {
          console.log('Packing List Status is not Active');
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, 3000));
        // // Wait for and double-click the invoice number
        // const invoiceNumberSelector = `#active > div > span > div > div > div.flexresults.hoverFocuses.singleFocus > table > tbody > tr > td.preserveLineBreaks.first-cell-content > span > span > span > a:nth-child(2)`;
        // await page.waitForSelector(invoiceNumberSelector, { visible: true });
        // await page.click(invoiceNumberSelector, { clickCount: 2 });
        // console.log('Invoice number clicked.');
        // Select the link element using its href attribute
        const linkElement = await page.$(
          'a[href*="PageResolver.jsp?pageResolverType=OrdersViewDocumentResolver"]'
        );

        if (linkElement) {
          // Click the element
          await linkElement.click();
          console.log('Link clicked successfully.');
        }
        await new Promise((resolve) => setTimeout(resolve, 5000));

        // Wait for and hover over the specified element
        // Wait for all matching div elements with inline style, or other identifiers
        // Wait for the "Print / PDF" button and click it
        const printButton = await page.waitForSelector(
          'button.btn-menu.popupmenu-trigger[title="Print / PDF"]',
          { visible: true }
        );

        await page.evaluate((btn) => btn.click(), printButton!);

        console.log('Clicking "Print / PDF"');

        // Wait for the PDF option and click it
        await new Promise((resolve) => setTimeout(resolve, 2000));

        const viewPdfOption = await page.waitForSelector(
          'a[href="javascript:loadPDF();"][role="menuitem"]',
          { visible: true }
        );

        await viewPdfOption!.click();

        console.log('Clicked view PDF option');

        // Wait longer after the click to ensure the request is captured
        await new Promise((resolve) => setTimeout(resolve, 5000));
        if (pdfUrlPL) {
          console.log('PDF URL captured:', pdfUrlPL);

          // Get cookies for the request
          const cookies = await page.cookies();
          // const fileName1 = `${3424014633}PL.pdf`; //ci_number// Adjust file name for Packing List
          const fileName1 = `${ciNo}_PL.pdf`;
          await this.downloadPdf(pdfUrlPL, fileName1, cookies);
          console.log('Downloaded Packing list', fileName1);
          // await this.handlePDFDownload(req);
          await new Promise((resolve) => setTimeout(resolve, 5000));

          // Close the modal
          const closeButtonSelector1 = 'button[title="Close"]';
          await page.waitForSelector(closeButtonSelector1, {
            visible: true,
          });
          const closeButton = await page.$(closeButtonSelector1);
          if (closeButton) {
            await closeButton.click();
            console.log('Close button clicked.');
          }
        }
      } catch (error) {
        const err = error as Error;

        console.error('Error occurred during PDF handling:', err);

        await this.inputRepo.update(
          { ciNumber: ciNo },
          {
            status: 'FAILED',
            remarks:
              err.message || 'Error occurred during PDF handling:',
          }
        );

        return {
          status: 'FAILED',
          ciNo,
          remarks: err.message,
        };
      }
      await new Promise((resolve) => setTimeout(resolve, 3000));

      // ******************************INVOICE CREATION******************************************
      // first check invoice exists// Navigate to applications and invoice options for Packing List
      await page.waitForSelector('#navmenu__applications', { visible: true });
      await page.click('#navmenu__applications');
      console.log('Logged in');
      await new Promise((resolve) => setTimeout(resolve, 2000));

      await page.waitForSelector('#navmenu__inprogressinvoices', {
        visible: true,
      });
      await page.click('#navmenu__inprogressinvoices');
      await new Promise((resolve) => setTimeout(resolve, 5000));
      // Enter the booking number and apply filter for Packing List
      const inputSelector1 =
        '#fixed-outer-filter-content > div > div > div.expanded-builder-panel-wrapper > div > div:nth-child(2) > span > span.has1values > span > input';
      await page.waitForSelector(inputSelector1, { visible: true });
      // await page.type(inputSelector1, 'MAA2091799'); //take booking number
      await page.type(inputSelector1, ciNo);
      await page.click(
        '#fixed-outer-filter-content > div > div > div.expanded-builder-panel-wrapper > span > button.btn.btn-primary'
      );
      await new Promise((resolve) => setTimeout(resolve, 3000));
      try {
        // Wait for the table element to be present
        const tableSelector =
          '#active > div > span > div > div > div.flexresults.hoverFocuses.singleFocus > table';
        await page.waitForSelector(tableSelector, { visible: true });

        // Check if the table contains "No Results"**********
        const noResultsSelector = 'table tbody tr.noresults';
        const noResults = await page.$(noResultsSelector);

        if (noResults) {
          console.log('No Results found for', ciNo);
          console.log("So creating Invoice")
          // return; // Exit the current iteration and proceed with the next ciNo
          // Extract data from the table
          // const rows = await page.evaluate(() => {
          //   const tableRows = Array.from(
          //     document.querySelectorAll('table tbody tr')
          //   );
          //   return tableRows.map((row) => {
          //     const packingListStatus = (
          //       row.querySelector('td:nth-child(3) span') as HTMLElement
          //     )?.innerText.trim();

          //     const issueDate = (
          //       row.querySelector('td:nth-child(4) span') as HTMLElement
          //     )?.innerText.trim();
          //     return { issueDate, packingListStatus };
          //   });
          // });

          await page.waitForSelector('#navmenu__create', { visible: true });
          const navMenu = await page.$('#navmenu__create');
          if (navMenu) {
            await navMenu.click();
          }
          await page.waitForSelector('#navmenu__invoicebymanifest', {
            visible: true,
          });
          await page.click('#navmenu__invoicebymanifest');
          await new Promise((resolve) => setTimeout(resolve, 5000));
          const invoice_input = '#MISinvoiceNumber';
          await page.waitForSelector(invoice_input, { visible: true });
          // await page.type(invoice_input, '3424014633'); //ci_number from front end
          await page.type(invoice_input, ciNo);
          await new Promise((resolve) => setTimeout(resolve, 2000));
          // filter
          await page.click(
            '#MIS > table > tbody > tr:nth-child(2) > td > table.listfilter > tbody > tr:nth-child(3) > td > table > tbody > tr > td:nth-child(1) > table > tbody > tr > td > a > span'
          );
          await new Promise((resolve) => setTimeout(resolve, 3000));
          //if no data in filter
          // Check if the exact message exists anywhere on the page
          const noDispatchMessage = await page.evaluate(() => {
            const tdElements = Array.from(document.querySelectorAll('td.steptablecell'));
            const match = tdElements.find(td => {
              const el = td as HTMLElement; // ✅ cast to HTMLElement for innerText access
              const text = el.innerText
                ?.replace(/\s+/g, ' ')     // normalize spaces
                .replace(/\u00A0/g, ' ')   // replace &nbsp; with normal space
                .trim();
              return text === 'There are no By Packing List/Dispatch to view.';
            });
            return match ? (match as HTMLElement).innerText.trim() : null;
          });

          if (noDispatchMessage) {
            const errorMessage = 'There are no By Packing List/Dispatch to view.';
            console.error(errorMessage);

            // Update DB and return failure
            await this.inputRepo.update(
              { ciNumber: ciNo },
              {
                status: 'FAILED',
                remarks: errorMessage,
              }
            );

            return { status: 'FAILED', ciNo, remarks: errorMessage };
          }
          // select all
          await page.click(
            '#MIS > table > tbody > tr:nth-child(3) > td > table:nth-child(2) > tbody > tr > td > table > tbody > tr > td:nth-child(1) > div > table > tbody > tr > td > a'
          );
          await new Promise((resolve) => setTimeout(resolve, 2000));
          // Add
          await page.click(
            '#MIS > table > tbody > tr:nth-child(3) > td > table:nth-child(3) > tbody > tr > td > input'
          );
          console.log('click on add');
          // select all-2
          await new Promise((resolve) => setTimeout(resolve, 5000));
          await page.click(
            '#MISSelections > table:nth-child(2) > tbody > tr:nth-child(1) > td > table > tbody > tr > td:nth-child(1) > div > table > tbody > tr > td > a'
          );
          console.log('click on select all');
          await new Promise((resolve) => setTimeout(resolve, 2000));
          // Create
          await page.click(
            '#MISSelections > table:nth-child(2) > tbody > tr:nth-child(2) > td:nth-child(2) > input'
          );
          console.log('click on create');
          await new Promise((resolve) => setTimeout(resolve, 5000));
          // ***Invoice - Identification***
          await page.waitForSelector('input[name="CommercialInvoice_asnNumber"]', { visible: true });
          // Set ASN number safely
          await page.evaluate((ansNoValue) => {
            const input = document.querySelector('input[name="CommercialInvoice_asnNumber"]') as HTMLInputElement | null;
            if (input) {
              input.value = ''; // clear existing value
              input.value = ansNoValue;
            }
          }, ansNo);

          console.log(`ASN Number entered: ${ansNo}`);
          await new Promise((resolve) => setTimeout(resolve, 2000));

          // await page.waitForSelector('#CommercialInvoice_shipmentMethod', { visible: true });
          // // Directly select the typeShip value coming from backend
          // if (typeShip) {
          //   await page.select('#CommercialInvoice_shipmentMethod', typeShip);
          //   console.log(`Shipment method selected: ${typeShip}`);
          // } else {
          //   console.log('No typeShip value provided, skipping shipment method selection.');
          // }
          await page.waitForSelector('#CommercialInvoice_shipmentMethod', { visible: true });

          // Normalize case-insensitive match for dropdown options
          if (typeShip) {
            const normalizedType = typeShip.trim().toLowerCase();
            // Get all dropdown options and find one that matches (case-insensitive)
            const options = await page.$$eval('#CommercialInvoice_shipmentMethod option', opts =>
              opts.map(o => ({ value: o.value, text: o.textContent.trim().toLowerCase() }))
            );
            const match = options.find(o => o.value.toLowerCase() === normalizedType || o.text === normalizedType);
            if (match) {
              await page.select('#CommercialInvoice_shipmentMethod', match.value);
              console.log(`Shipment method selected: ${match.value}`);
            } else {
              console.log(`No matching shipment method found for: ${typeShip}`);
            }
          } else {
            console.log('No typeShip value provided, skipping shipment method selection.');
          }

          // Trigger change event to sync the form
          await page.evaluate(() => {
            document
              .querySelector('#CommercialInvoice_shipmentMethod')
              ?.dispatchEvent(new Event('change'));
          });
          await new Promise((resolve) => setTimeout(resolve, 2000));

          // Invoice created date
          // Step 2: Set Invoice Issue Date using invoiceCreatedDate (from backend)
          const invoiceDate = new Date(invoiceIssueDate);
          const issueMonth = invoiceDate.getMonth() + 1; // months are 0-based
          const issueDay = invoiceDate.getDate();
          const issueYear = invoiceDate.getFullYear();

          console.log(
            `Setting Invoice Issue Date: ${issueMonth}/${issueDay}/${issueYear}`
          );

          // Select month
          await page.select(
            '#CommercialInvoice_issueDate_month',
            issueMonth.toString()
          );
          await new Promise((resolve) => setTimeout(resolve, 1000)); // allow day dropdown update

          // Select day
          await page.select(
            '#CommercialInvoice_issueDate_day',
            issueDay.toString()
          );

          // Select year
          await page.select(
            '#CommercialInvoice_issueDate_year',
            issueYear.toString()
          );

          // Trigger change events so syncDateValue() runs
          await page.evaluate(() => {
            document
              .querySelector('#CommercialInvoice_issueDate_month')
              ?.dispatchEvent(new Event('change'));

            document
              .querySelector('#CommercialInvoice_issueDate_day')
              ?.dispatchEvent(new Event('change'));

            document
              .querySelector('#CommercialInvoice_issueDate_year')
              ?.dispatchEvent(new Event('change'));
          });

          console.log(
            `Invoice Issue Date successfully set to: ${issueMonth}/${issueDay
              .toString()
              .padStart(2, '0')}/${issueYear}`
          );
          await new Promise((resolve) => setTimeout(resolve, 3000)); // allow day dropdown update

          // Step 1: Get the selected values for the ship date
          const selectedMonth = await page.$eval(
            '#CommercialInvoice_shipDate_month option:checked',
            (el) => el.value
          );
          const selectedDay = await page.$eval(
            '#CommercialInvoice_shipDate_day option:checked',
            (el) => el.value
          );
          const selectedYear = await page.$eval(
            '#CommercialInvoice_shipDate_year option:checked',
            (el) => el.value
          );
          // Save in variable
          const exFactoryDate = {
            month: selectedMonth,
            day: selectedDay,
            year: selectedYear,
          };
          console.log(
            `Selected Ex factory date: ${selectedMonth}/${selectedDay}/${selectedYear}`
          );
          // Step 2: Increment the date by 1 day
          const currentDate = new Date(
            `${selectedYear}-${selectedMonth}-${selectedDay}`
          );
          currentDate.setDate(currentDate.getDate() + 1);
          const newMonth = currentDate.getMonth() + 1; // Months are 0-based
          const newDay = currentDate.getDate();
          const newYear = currentDate.getFullYear();
          console.log(
            `Updated expected shipment date: ${newMonth}/${newDay}/${newYear}`
          );
          // Step 3: Set the month first, wait for the day dropdown to update
          await page.select(
            '#CommercialInvoice_expectedShipmentDate_month',
            newMonth.toString()
          );
          await new Promise((resolve) => setTimeout(resolve, 2000));
          // const availableDays = await page.$$eval('#CommercialInvoice_expectedShipmentDate_day option',(options) => options.map((option) => option.value));
          // console.log(`Available days for month ${newMonth}: ${availableDays.join(', ')}`);
          // console.log(
          //   `Trying to select day: ${newDay.toString().padStart(2, '0')}`
          // );
          // if (availableDays.includes(newDay.toString().padStart(2, '0'))) {
          //   await page.select(
          //     '#CommercialInvoice_expectedShipmentDate_day',
          //     newDay.toString().padStart(2, '0')
          //   );
          // } else if (availableDays.includes(newDay.toString())) {
          //   // In case the dropdown doesn't use padded days, try without padding
          //   console.log(`Trying to select day without padding: ${newDay}`);
          await page.select(
            '#CommercialInvoice_expectedShipmentDate_day',
            newDay.toString()
          );
          // } else {
          //   console.error(`Day ${newDay} is not available for month ${newMonth}`);
          // }

          // Step 6: Set the year
          await page.select(
            '#CommercialInvoice_expectedShipmentDate_year',
            newYear.toString()
          );

          // Step 7: Manually trigger change events for the dropdowns
          await page.evaluate(() => {
            document
              .querySelector('#CommercialInvoice_expectedShipmentDate_month')
              ?.dispatchEvent(new Event('change'));

            document
              .querySelector('#CommercialInvoice_expectedShipmentDate_day')
              ?.dispatchEvent(new Event('change'));

            document
              .querySelector('#CommercialInvoice_expectedShipmentDate_year')
              ?.dispatchEvent(new Event('change'));
          });

          // Step 8: Log the final expected shipment date
          console.log(
            `Updated expected shipment date: ${newMonth}/${newDay
              .toString()
              .padStart(2, '0')}/${newYear}`
          );

          // Step 8: Wait for and get the selected month, day, and year from the dropdowns
          const expectedMonth = await page.$eval(
            '#CommercialInvoice_expectedShipmentDate_month option:checked',
            (el) => el.value // Get the value of the selected month
          );
          const expectedDay = await page.$eval(
            '#CommercialInvoice_expectedShipmentDate_day option:checked',
            (el) => el.value // Get the value of the selected day
          );
          const expectedYear = await page.$eval(
            '#CommercialInvoice_expectedShipmentDate_year option:checked',
            (el) => el.value // Get the value of the selected year
          );
          // Use backticks for template literals to interpolate the values
          const expectedDate = `${expectedMonth}/${expectedDay}/${expectedYear}`;

          console.log(expectedDate);
          // 	FCR/HAWB
          await page.waitForSelector(
            '#CommercialInvoice_reference__2_propertyValue',
            { visible: true }
          );

          await page.click('#CommercialInvoice_reference__2_propertyValue', {
            clickCount: 3,
          });

          await page.type(
            '#CommercialInvoice_reference__2_propertyValue',
            boNo
          );
          //Build
          // Wait for the anchor link to be available on the page
          await page.waitForSelector(
            'a[href="javascript:jumpToStep(\'Build\')"]'
          );

          // Select the anchor link by its href attribute
          const buildLink = await page.$(
            'a[href="javascript:jumpToStep(\'Build\')"]'
          );

          if (buildLink) {
            // Click on the link
            await buildLink.click();
          }

          await new Promise((resolve) => setTimeout(resolve, 5000));
          // GET INVOICE TOTAL FROM TABLE BY TEXT (DYNAMIC TABLE POSITION)
          await page.waitForSelector('table.pagecolor');

          const invoiceTotalText = await page.evaluate(() => {
            const tables = Array.from(document.querySelectorAll('table.pagecolor'));

            for (const table of tables) {
              const rows = Array.from(table.querySelectorAll('tr'));

              for (const row of rows) {
                const cells = Array.from(row.querySelectorAll('td'));

                const labelCell = cells.find((td) =>
                  td.innerText.replace(/\s+/g, ' ').trim().includes('Invoice Total')
                );

                if (labelCell && cells.length > 0) {
                  // Last td contains amount
                  const amount =
                    cells[cells.length - 1].innerText.replace(/,/g, '').trim();

                  return amount;
                }
              }
            }

            return null;
          });

          console.log('Invoice Total from page:', invoiceTotalText);
          // ======================================================
          // SAVE EXTRACTED VALUE INTO DB COLUMN -> gtnInvQty
          // ======================================================

          await this.inputRepo.update(
            { ciNumber: ciNo }, // condition
            {
              gtnInvQty: invoiceTotalText || '0.00',
            }
          );

          console.log(
            `GTN Invoice Qty updated in DB: ${invoiceTotalText}`
          );
          // ======================================================
          // MATCH WITH DB VALUE
          // crm_inv_qty already coming from DB
          // ======================================================

          const dbAmount = Number(
            String(crmInvQty).replace(/,/g, '').trim()
          ).toFixed(2);

          const pageAmount = Number(
            String(invoiceTotalText).replace(/,/g, '').trim()
          ).toFixed(2);

          console.log('DB Amount:', dbAmount);
          console.log('Page Amount:', pageAmount);

          const isPriceMatched = dbAmount === pageAmount;

          if (isPriceMatched) {
            console.log('✅ Price matched. Proceeding with approval process.');
          } else {
            console.log('❌ Price mismatch.');
            // return
            console.log(
              `DB: ${dbAmount} | PAGE: ${pageAmount}`
            );
          }
          // Additional terms
          // Wait for the anchor link to be available on the page
          await page.waitForSelector(
            'a[href="javascript:jumpToStep(\'AdditionalTerms\')"]'
          );
          // Select the anchor link by its href attribute
          const additionalTermsLink = await page.$(
            'a[href="javascript:jumpToStep(\'AdditionalTerms\')"]'
          );
          if (additionalTermsLink) {
            // Click on the link
            await additionalTermsLink.click();
          }
          await new Promise((resolve) => setTimeout(resolve, 5000));
          // Select all checkboxes
          const checkboxSelectors = [
            'input[name="CommercialInvoice_phrase__1_ackOfTerm_checkbox"]',
            'input[name="CommercialInvoice_phrase__2_ackOfTerm_checkbox"]',
            'input[name="CommercialInvoice_phrase__3_ackOfTerm_checkbox"]',
          ];

          // for (const selector of checkboxSelectors) {
          //   // Check if the checkbox is already selected
          //   const isChecked = await page.$eval(
          //     selector,
          //     (checkbox: HTMLInputElement) => checkbox.checked
          //   );

          //   // If not checked, click the checkbox to select it
          //   if (!isChecked) {
          //     await page.click(selector);
          //     console.log(`Selected checkbox: ${selector}`);
          //   }
          // }
          for (const selector of checkboxSelectors) {
            // Check if the checkbox is already selected
            const isChecked = await page.$eval(selector, (checkbox) => {
              return (checkbox as HTMLInputElement).checked;
            });

            // If not checked, click the checkbox to select it
            if (!isChecked) {
              await page.click(selector);
              console.log(`Selected checkbox: ${selector}`);
            }
          }
          await new Promise((resolve) => setTimeout(resolve, 1000));
          // Loading Port
          const loadingPort = loadPort;

          await page.waitForSelector(
            'input[name="CommercialInvoice_portOfLoading"]',
            { visible: true }
          );

          await page.click(
            'input[name="CommercialInvoice_portOfLoading"]',
            { clickCount: 3 }
          );

          await page.type(
            'input[name="CommercialInvoice_portOfLoading"]',
            loadingPort
          );

          // Discharge Port
          await new Promise((resolve) => setTimeout(resolve, 1000));

          const disPort = dischargePort;

          await page.waitForSelector(
            'input[name="CommercialInvoice_portOfDischarge"]',
            { visible: true }
          );

          await page.click(
            'input[name="CommercialInvoice_portOfDischarge"]',
            { clickCount: 3 }
          );

          await page.type(
            'input[name="CommercialInvoice_portOfDischarge"]',
            disPort
          );
          // vessel name
          await page.waitForSelector(
            'input[name="CommercialInvoice_vesselName"]',
            { visible: true }
          );

          await page.click(
            'input[name="CommercialInvoice_vesselName"]',
            { clickCount: 3 }
          );

          await page.type(
            'input[name="CommercialInvoice_vesselName"]',
            vesselName
          );
          // Actual Dispatch date
          await new Promise((resolve) => setTimeout(resolve, 1000));
          const currentDate1 = new Date(
            `${expectedYear}-${expectedMonth}-${expectedDay}`
          );
          currentDate1.setDate(currentDate1.getDate() + 7);
          const newMonth1 = currentDate1.getMonth() + 1; // Months are 0-based
          const newDay1 = currentDate1.getDate();
          const newYear1 = currentDate1.getFullYear();
          console.log(
            `Updated Actual Dispatch date: ${newMonth1}/${newDay1}/${newYear1}`
          );

          await page.select(
            '#CommercialInvoice_actualShipDate_month',
            newMonth1.toString()
          );
          await page.select(
            '#CommercialInvoice_actualShipDate_day',
            newDay1.toString()
          );
          await page.select(
            '#CommercialInvoice_actualShipDate_year',
            newYear1.toString()
          );

          // Manually trigger the 'change' events for the dropdowns to sync the form
          await page.evaluate(() => {
            document
              .querySelector('#CommercialInvoice_actualShipDate_month')!
              .dispatchEvent(new Event('change'));

            document
              .querySelector('#CommercialInvoice_actualShipDate_day')!
              .dispatchEvent(new Event('change'));

            document
              .querySelector('#CommercialInvoice_actualShipDate_year')!
              .dispatchEvent(new Event('change'));
          });

          // Get the values of the selected month, day, and year
          const actualMonth = await page.$eval(
            '#CommercialInvoice_actualShipDate_month option:checked',
            (el) => el.value
          );
          const actualDay = await page.$eval(
            '#CommercialInvoice_actualShipDate_day option:checked',
            (el) => el.value
          );
          const actualYear = await page.$eval(
            '#CommercialInvoice_actualShipDate_year option:checked',
            (el) => el.value
          );
          console.log(
            `Actual shipment date set: ${actualMonth}/${actualDay}/${actualYear}`
          );

          // Estimated arrival date
          // const currentDate2 = new Date(
          //   `${expectedYear}-${expectedMonth}-${expectedDay}`
          // );
          // currentDate2.setDate(currentDate2.getDate() + 30);
          // const newMonth2 = currentDate2.getMonth() + 1; // Months are 0-based
          // const newDay2 = currentDate2.getDate();
          // const newYear2 = currentDate2.getFullYear();
          // console.log(
          //   `Updated Arrival Dispatch date: ${newMonth2}/${newDay2}/${newYear2}`
          // );

          // await page.select(
          //   '#CommercialInvoice_estimatedArrivalDate_month',
          //   newMonth2.toString()
          // );
          // await page.select(
          //   '#CommercialInvoice_estimatedArrivalDate_day',
          //   newDay2.toString()
          // );
          // await page.select(
          //   '#CommercialInvoice_estimatedArrivalDate_year',
          //   newYear2.toString()
          // );

          // // Manually trigger the 'change' events for the dropdowns to sync the form
          // await page.evaluate(() => {
          //   document
          //     .querySelector('#CommercialInvoice_estimatedArrivalDate_month')
          //     .dispatchEvent(new Event('change'));
          //   document
          //     .querySelector('#CommercialInvoice_estimatedArrivalDate_day')
          //     .dispatchEvent(new Event('change'));
          //   document
          //     .querySelector('#CommercialInvoice_estimatedArrivalDate_year')
          //     .dispatchEvent(new Event('change'));
          // });
          // Estimated Arrival Date
          await new Promise((resolve) => setTimeout(resolve, 2000));
          const arrivalDate = new Date(
            `${expectedYear}-${expectedMonth}-${expectedDay}`
          );
          // Add +7 for departure, then +7 (air) or +30 (ocean)
          const isAir = vesselName && vesselName.toLowerCase().includes('air');
          arrivalDate.setDate(arrivalDate.getDate() + 7 + (isAir ? 7 : 30));

          const arrMonth = arrivalDate.getMonth() + 1;
          const arrDay = arrivalDate.getDate();
          const arrYear = arrivalDate.getFullYear();

          console.log(
            `Estimated Arrival date set: ${arrMonth}/${arrDay}/${arrYear} (${vesselName.toUpperCase()})`
          );

          await page.select(
            '#CommercialInvoice_estimatedArrivalDate_month',
            arrMonth.toString()
          );
          await page.select(
            '#CommercialInvoice_estimatedArrivalDate_day',
            arrDay.toString()
          );
          await page.select(
            '#CommercialInvoice_estimatedArrivalDate_year',
            arrYear.toString()
          );

          await page.evaluate(() => {
            ['month', 'day', 'year'].forEach((part) => {
              document
                .querySelector(`#CommercialInvoice_estimatedArrivalDate_${part}`)
                ?.dispatchEvent(new Event('change'));
            });
          });

          console.log(`Actual Arrival date set: ${arrMonth}/${arrDay}/${arrYear}`);
          // Get the values of the selected month, day, and year for the arrival date
          const arrivalMonth = await page.$eval(
            '#CommercialInvoice_estimatedArrivalDate_month option:checked',
            (el) => el.value
          );
          const arrivalDay = await page.$eval(
            '#CommercialInvoice_estimatedArrivalDate_day option:checked',
            (el) => el.value
          );
          const arrivalYear = await page.$eval(
            '#CommercialInvoice_estimatedArrivalDate_year option:checked',
            (el) => el.value
          );
          console.log(
            `Actual Arrival date: ${arrivalMonth}/${arrivalDay}/${arrivalYear}`
          );

          // Parties
          // Wait for the anchor link to be available on the page
          await page.waitForSelector('a[href="javascript:jumpToStep(\'Party\')"]');
          // Select the anchor link by its href attribute
          const partiesTermsLink = await page.$(
            'a[href="javascript:jumpToStep(\'Party\')"]'
          );
          if (partiesTermsLink) {
            // Click on the link
            await partiesTermsLink.click();
          }
          await new Promise((resolve) => setTimeout(resolve, 3000));
          // Step 2: Go to the select element based on typeShip
          // Step 2: Go to the select element based on vessel name
          if (isAir) {
            // For air shipment, select "Seller"
            await page.select('#CommercialInvoice_PODCreator', 'Seller');
            console.log('Vessel is Air — POD Creator set to Seller.');
            // LOOK UP
            await page.waitForSelector('.searchbuttontext');
            // Click on the link
            await page.click('.searchbuttontext');
            await new Promise((resolve) => setTimeout(resolve, 1000));
            // Get the iframes available on the page
            const frames = await page.frames();

            // Log the URLs of all iframes for debugging
            console.log('Available iframes:');
            frames.forEach((frame) => {
              console.log(frame.url());
            });

            const iframeHandle = await page.waitForSelector(
              'iframe[src*="ProviderPartyPopUp.jsp"]'
            );
            if (iframeHandle) {
              console.log('found Iframe');

              // Get the iframe's content frame
              const iframe = await iframeHandle.contentFrame();
              await new Promise((resolve) => setTimeout(resolve, 1000));

              if (iframe) {
                // Wait for the input field to be available
                await iframe.waitForSelector('input[name="PartyNameSearchString"]');

                // Type the search string into the input field
                await iframe.type('input[name="PartyNameSearchString"]', 'Shahi');

                // Wait for the search button to be available and click it
                await iframe.waitForSelector(
                  'input[type="button"][onclick*="submitUserAction(\'Search\')"]'
                );
                await iframe.click(
                  'input[type="button"][onclick*="submitUserAction(\'Search\')"]'
                );
                await new Promise((resolve) => setTimeout(resolve, 5000));
                await iframe.waitForSelector('a[href="#"][onclick*="setAddress"]');
                await iframe.click('a[href="#"][onclick*="setAddress"]');
              } else {
                console.log('Unable to access the iframe content');
              }
            } else {
              console.log('Iframe not found');
            }
          } else {
            // For ocean shipment, no change (Consolidator by default)
            console.log(
              'Vessel is Ocean — Consolidator (LSP) is selected by default.'
            );
          }

          await new Promise((resolve) => setTimeout(resolve, 1000));
          // Preview
          await page.waitForSelector('a[href="javascript:jumpToStep(\'Review\')"]');
          // Select the anchor link by its href attribute
          const previewTermsLink = await page.$(
            'a[href="javascript:jumpToStep(\'Review\')"]'
          );
          if (previewTermsLink) {
            // Click on the link
            await previewTermsLink.click();
          }
          // validate
          await new Promise((resolve) => setTimeout(resolve, 5000));
          // Trigger the onclick event using JavaScript execution
          await page.evaluate(() => {
            const button = document.querySelector(
              'input[value="Validate"].styledActionButton'
            ) as HTMLInputElement;
            if (button) {
              button.click(); // Simulate a click, which will trigger the onclick event
            }
          });
          await new Promise((resolve) => setTimeout(resolve, 8000));

          // //APPROVE
          // // Check if multiple "Approve" buttons exist, click only the first one
          // const approveButtons = await page.$$('input[value="Approve"].styledActionButton');
          // if (approveButtons && approveButtons.length > 0) {
          //   console.log(`Found ${approveButtons.length} Approve button(s), clicking the first one...`);
          //   await approveButtons[0].click();
          // await new Promise((resolve) => setTimeout(resolve, 5000));
          // // Prepare to automatically accept the popup that appears after clicking OK
          // page.once('dialog', async (dialog) => {
          //   console.log(`Popup detected: ${dialog.message()}`);
          //   await dialog.accept();
          //   console.log('Popup accepted');
          // });
          // await new Promise((resolve) => setTimeout(resolve, 8000));

          // // Check for popup "OK" button and click it
          // const okButton = await page.$('input[value="Ok"].styledActionButton');
          // if (okButton) {
          //   console.log('Clicking popup OK button...');
          //   await okButton.click();
          //   await new Promise((resolve) => setTimeout(resolve, 8000));
          // }

          // // After Approve and Ok → download the PDF
          // console.log('Proceeding to download PDF after Approve...');
          // ======================================================
          // APPROVE ONLY IF PRICE MATCHED
          // ======================================================

          if (isPriceMatched) {
            console.log('✅ Price matched → Approving document');
            //APPROVE
            // Check if multiple "Approve" buttons exist, click only the first one
            const approveButtons = await page.$$('input[value="Approve"].styledActionButton');
            if (approveButtons && approveButtons.length > 0) {
              console.log(`Found ${approveButtons.length} Approve button(s), clicking the first one...`);
              await approveButtons[0].click();
              await new Promise((resolve) => setTimeout(resolve, 5000));
              // Prepare to automatically accept the popup that appears after clicking OK
              page.once('dialog', async (dialog) => {
                console.log(`Popup detected: ${dialog.message()}`);
                await dialog.accept();
                console.log('Popup accepted');
              });
              await new Promise((resolve) => setTimeout(resolve, 8000));

              // Check for popup "OK" button and click it
              const okButton = await page.$('input[value="Ok"].styledActionButton');
              if (okButton) {
                console.log('Clicking popup OK button...');
                await okButton.click();
                await new Promise((resolve) => setTimeout(resolve, 8000));
              }

              // After Approve and Ok → download the PDF
              console.log('Proceeding to download PDF after Approve...');
            }
            // Wait for the "Print / PDF" button and click it
            const printButton1 = await page.waitForSelector(
              'button.btn-menu.popupmenu-trigger[title="Print / PDF"]',
              { visible: true }
            );

            await page.evaluate((btn) => btn.click(), printButton1!);

            console.log('Clicking "Print / PDF"');

            // Wait for the PDF option and click it
            await new Promise((resolve) => setTimeout(resolve, 5000));
            const viewPdfOption1 = await page.waitForSelector(
              'a[href^="javascript:loadDocumentPDF"][role="menuitem"]',
              { visible: true }
            );

            await viewPdfOption1!.click();

            console.log('Clicked view PDF option');
            if (viewPdfOption1) {
              console.log('Hovered over the second matching element.');
              await new Promise((resolve) => setTimeout(resolve, 3000));
              console.log('View PDF option clicked.');
              // Wait longer after the click to ensure the request is captured
              await new Promise((resolve) => setTimeout(resolve, 5000));
              if (pdfUrlINV) {
                console.log('PDF URL captured:', pdfUrlINV);
                // Get cookies for the request
                const cookies = await page.cookies();
                // const fileName1 = `${3424014633}PL.pdf`; //ci_number// Adjust file name for Packing List
                const fileName1 = `${ciNo}_IN.pdf`;
                await this.downloadPdf(pdfUrlINV, fileName1, cookies);
                // await this.handlePDFDownload(req);
                await new Promise((resolve) => setTimeout(resolve, 5000));

                // Close the modal
                const closeButtonSelector1 = 'button[title="Close"]';
                await page.waitForSelector(closeButtonSelector1, {
                  visible: true,
                });
                const closeButton = await page.$(closeButtonSelector1);
                if (closeButton) {
                  await closeButton.click();
                  console.log('Close button clicked.');
                }
              }
              if (typeShip?.toLowerCase() !== 'air') {
                console.log('Completed Successfully!!!');

                await this.inputRepo.update(
                  { ciNumber: ciNo },
                  {
                    status: 'COMPLETED',
                    completedAt: new Date(),
                  }
                );

                return { status: 'COMPLETED' };
              }

              // return { status: 'COMPLETED' };
            } else {
              const errorMessage = 'Error occurred during PDF handling';
              console.error(errorMessage);

              await this.inputRepo.update(
                { ciNumber: ciNo },
                {
                  status: 'FAILED',
                  remarks: errorMessage,
                }
              );

              // return { status: 'FAILED', ciNo, remarks: errorMessage };
            }

            // ======================================================
            // FORWARDER
            // ======================================================

            if (typeShip?.toLowerCase() === 'air') {

              console.log('Air shipment detected');

              // Wait for breadcrumb links
              await page.waitForSelector(
                'article.main ul.breadcrumb li a',
                {
                  visible: true,
                }
              );

              // Click dynamic "Invoice Folder XXXXX" link
              await page.evaluate(() => {

                const links = Array.from(
                  document.querySelectorAll(
                    'article.main ul.breadcrumb li a'
                  )
                ) as HTMLAnchorElement[];

                const invoiceFolderLink = links.find(link =>
                  link.href.includes('InvoiceFolder?key=')
                );
                console.log("It clicked the folder")
                if (invoiceFolderLink) {

                  invoiceFolderLink.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                  });

                  invoiceFolderLink.click();

                  console.log(
                    'Clicked Invoice Folder:',
                    invoiceFolderLink.href
                  );
                }

              });

              await new Promise((resolve) => setTimeout(resolve, 5000));
              // Wait for the Documents table
              await page.waitForSelector('table.pagecolor', {
                visible: true,
              });

              // Click "Forwarder\'s Cargo Receipt"
              await page.evaluate(() => {

                // Get all links inside page
                const links = Array.from(
                  document.querySelectorAll('a')
                ) as HTMLAnchorElement[];

                // Find the exact document link
                const forwarderLink = links.find(link =>
                  link.textContent
                    ?.replace(/\s+/g, ' ')
                    .trim()
                    .includes("Forwarder's Cargo Receipt")
                );

                if (forwarderLink) {

                  forwarderLink.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center',
                  });

                  forwarderLink.click();

                  console.log(
                    'Clicked Forwarder Cargo Receipt:',
                    forwarderLink.href
                  );

                } else {

                  console.log(
                    "Forwarder's Cargo Receipt link not found"
                  );
                }

              });

              await new Promise((resolve) => setTimeout(resolve, 5000));
              // =====================================================
              // SET DISPATCH DATE = EX FACTORY DATE
              // =====================================================

              await page.select(
                '#ForwarderCargoReceipt_shippingDocumentTerms_dispatchDate_month',
                exFactoryDate.month
              );

              await page.select(
                '#ForwarderCargoReceipt_shippingDocumentTerms_dispatchDate_day',
                exFactoryDate.day
              );

              await page.select(
                '#ForwarderCargoReceipt_shippingDocumentTerms_dispatchDate_year',
                exFactoryDate.year
              );

              // Trigger change event
              await page.evaluate(() => {
                const yearDropdown = document.querySelector(
                  '#ForwarderCargoReceipt_shippingDocumentTerms_dispatchDate_year'
                ) as HTMLSelectElement;

                yearDropdown.dispatchEvent(
                  new Event('change', { bubbles: true })
                );
              });

              console.log(
                `Dispatch Date Set: ${exFactoryDate.month}/${exFactoryDate.day}/${exFactoryDate.year}`
              );
              await new Promise((resolve) => setTimeout(resolve, 3000));

              // =====================================================
              // SET ACTUAL DEPARTURE DATE = EX FACTORY DATE
              // =====================================================

              await page.select(
                '#ForwarderCargoReceipt_actualShipDate_month',
                exFactoryDate.month
              );

              await page.select(
                '#ForwarderCargoReceipt_actualShipDate_day',
                exFactoryDate.day
              );

              await page.select(
                '#ForwarderCargoReceipt_actualShipDate_year',
                exFactoryDate.year
              );

              // Trigger change event
              await page.evaluate(() => {
                const yearDropdown = document.querySelector(
                  '#ForwarderCargoReceipt_actualShipDate_year'
                ) as HTMLSelectElement;

                yearDropdown.dispatchEvent(
                  new Event('change', { bubbles: true })
                );
              });

              console.log(
                `Actual Departure Date Set: ${exFactoryDate.month}/${exFactoryDate.day}/${exFactoryDate.year}`
              );
              await new Promise((resolve) => setTimeout(resolve, 5000));
              // =====================================================
              // CLICK ACKNOWLEDGEMENT CHECKBOX
              // =====================================================
              await page.waitForSelector(
                'input[name="ForwarderCargoReceipt_shippingDocumentTerms_ackOfLogisticsPvdrStmtcheckbox"]',
                {
                  visible: true,
                }
              );

              await page.click(
                'input[name="ForwarderCargoReceipt_shippingDocumentTerms_ackOfLogisticsPvdrStmtcheckbox"]'
              );

              console.log('Acknowledgement checkbox checked');

              // validate forwarder
              await new Promise((resolve) => setTimeout(resolve, 3000));
              // Trigger the onclick event using JavaScript execution
              await page.evaluate(() => {
                const button = document.querySelector(
                  'input[value="Validate"].styledActionButton'
                ) as HTMLInputElement;
                if (button) {
                  button.click(); // Simulate a click, which will trigger the onclick event
                }
              });
              await new Promise((resolve) => setTimeout(resolve, 8000));
              // now approve forwarder
              //APPROVE
              // Check if multiple "Approve" buttons exist, click only the first one
              const approveButtons = await page.$$('input[value="Approve"].styledActionButton');
              if (approveButtons && approveButtons.length > 0) {
                console.log(`Found ${approveButtons.length} Approve button(s), clicking the first one...`);
                await approveButtons[0].click();
                await new Promise((resolve) => setTimeout(resolve, 5000));
                // Prepare to automatically accept the popup that appears after clicking OK
                page.once('dialog', async (dialog) => {
                  console.log(`Popup detected: ${dialog.message()}`);
                  await dialog.accept();
                  console.log('Popup accepted');
                });
                await new Promise((resolve) => setTimeout(resolve, 8000));

                // Check for popup "OK" button and click it
                const okButton = await page.$('input[value="Ok"].styledActionButton');
                if (okButton) {
                  console.log('Clicking popup OK button...');
                  await okButton.click();
                  await new Promise((resolve) => setTimeout(resolve, 8000));
                }

                // After Approve and Ok → download the PDF
                console.log('Proceeding to download PDF after Approve...');
              }
              console.log('Completed Successfully!!!');
              await this.inputRepo.update(
                { ciNumber: ciNo },
                {
                  status: 'COMPLETED',
                }
              );
            }
          } else {
            console.log(
              `❌ Price mismatch → Skipping Approve. DB: ${dbAmount} | PAGE: ${pageAmount}`
            );
            await this.inputRepo.update(
              { ciNumber: ciNo },
              {
                remarks: 'Price Mismatch - Validated',
              }

            )
          }
        } else {
          console.log('Result Found');
          // Wait for first row invoice link
          const invoiceSelector =
            'table tbody tr:nth-child(1) td a[href*="PageResolver.jsp"]';

          await page.waitForSelector(invoiceSelector, {
            visible: true,
          });

          // Scroll into view
          await page.evaluate((selector) => {

            const el = document.querySelector(selector);

            if (el) {
              el.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
              });
            }

          }, invoiceSelector);

          await new Promise((resolve) => setTimeout(resolve, 2000));

          // Get element handle
          const invoiceLink = await page.$(invoiceSelector);

          if (invoiceLink) {

            // REAL DOUBLE CLICK
            await invoiceLink.click({
              clickCount: 2,
              delay: 200,
            });

            console.log('Invoice double clicked');

            // Wait for page/navigation/modal load
            await new Promise((resolve) => setTimeout(resolve, 8000));
          }
          // ***Invoice - Identification***
          const asnInput = await page.$('input[name="CommercialInvoice_asnNumber"]');
          if (asnInput) {
            await page.waitForSelector('input[name="CommercialInvoice_asnNumber"]', { visible: true });
            // Set ASN number safely
            await page.evaluate((ansNoValue) => {
              const input = document.querySelector('input[name="CommercialInvoice_asnNumber"]') as HTMLInputElement | null;
              if (input) {
                input.value = ''; // clear existing value
                input.value = ansNoValue;
              }
            }, ansNo);

            console.log(`ASN Number entered: ${ansNo}`);
            await new Promise((resolve) => setTimeout(resolve, 2000));

            // await page.waitForSelector('#CommercialInvoice_shipmentMethod', { visible: true });
            // // Directly select the typeShip value coming from backend
            // if (typeShip) {
            //   await page.select('#CommercialInvoice_shipmentMethod', typeShip);
            //   console.log(`Shipment method selected: ${typeShip}`);
            // } else {
            //   console.log('No typeShip value provided, skipping shipment method selection.');
            // }
            await page.waitForSelector('#CommercialInvoice_shipmentMethod', { visible: true });

            // Normalize case-insensitive match for dropdown options
            if (typeShip) {
              const normalizedType = typeShip.trim().toLowerCase();
              // Get all dropdown options and find one that matches (case-insensitive)
              const options = await page.$$eval('#CommercialInvoice_shipmentMethod option', opts =>
                opts.map(o => ({ value: o.value, text: o.textContent.trim().toLowerCase() }))
              );
              const match = options.find(o => o.value.toLowerCase() === normalizedType || o.text === normalizedType);
              if (match) {
                await page.select('#CommercialInvoice_shipmentMethod', match.value);
                console.log(`Shipment method selected: ${match.value}`);
              } else {
                console.log(`No matching shipment method found for: ${typeShip}`);
              }
            } else {
              console.log('No typeShip value provided, skipping shipment method selection.');
            }

            // Trigger change event to sync the form
            await page.evaluate(() => {
              document
                .querySelector('#CommercialInvoice_shipmentMethod')
                ?.dispatchEvent(new Event('change'));
            });
            await new Promise((resolve) => setTimeout(resolve, 2000));

            // Invoice created date
            // Step 2: Set Invoice Issue Date using invoiceCreatedDate (from backend)
            const invoiceDate = new Date(invoiceIssueDate);
            const issueMonth = invoiceDate.getMonth() + 1; // months are 0-based
            const issueDay = invoiceDate.getDate();
            const issueYear = invoiceDate.getFullYear();

            console.log(
              `Setting Invoice Issue Date: ${issueMonth}/${issueDay}/${issueYear}`
            );

            // Select month
            await page.select(
              '#CommercialInvoice_issueDate_month',
              issueMonth.toString()
            );
            await new Promise((resolve) => setTimeout(resolve, 1000)); // allow day dropdown update

            // Select day
            await page.select(
              '#CommercialInvoice_issueDate_day',
              issueDay.toString()
            );

            // Select year
            await page.select(
              '#CommercialInvoice_issueDate_year',
              issueYear.toString()
            );

            // Trigger change events so syncDateValue() runs
            await page.evaluate(() => {
              document
                .querySelector('#CommercialInvoice_issueDate_month')
                ?.dispatchEvent(new Event('change'));

              document
                .querySelector('#CommercialInvoice_issueDate_day')
                ?.dispatchEvent(new Event('change'));

              document
                .querySelector('#CommercialInvoice_issueDate_year')
                ?.dispatchEvent(new Event('change'));
            });

            console.log(
              `Invoice Issue Date successfully set to: ${issueMonth}/${issueDay
                .toString()
                .padStart(2, '0')}/${issueYear}`
            );
            await new Promise((resolve) => setTimeout(resolve, 3000)); // allow day dropdown update

            // Step 1: Get the selected values for the ship date
            const selectedMonth = await page.$eval(
              '#CommercialInvoice_shipDate_month option:checked',
              (el) => el.value
            );
            const selectedDay = await page.$eval(
              '#CommercialInvoice_shipDate_day option:checked',
              (el) => el.value
            );
            const selectedYear = await page.$eval(
              '#CommercialInvoice_shipDate_year option:checked',
              (el) => el.value
            );
            // Save in variable
            const exFactoryDate = {
              month: selectedMonth,
              day: selectedDay,
              year: selectedYear,
            };
            console.log(
              `Selected Ex factory date: ${selectedMonth}/${selectedDay}/${selectedYear}`
            );
            // Step 2: Increment the date by 1 day
            const currentDate = new Date(
              `${selectedYear}-${selectedMonth}-${selectedDay}`
            );
            currentDate.setDate(currentDate.getDate() + 1);
            const newMonth = currentDate.getMonth() + 1; // Months are 0-based
            const newDay = currentDate.getDate();
            const newYear = currentDate.getFullYear();
            console.log(
              `Updated expected shipment date: ${newMonth}/${newDay}/${newYear}`
            );
            // Step 3: Set the month first, wait for the day dropdown to update
            await page.select(
              '#CommercialInvoice_expectedShipmentDate_month',
              newMonth.toString()
            );
            await new Promise((resolve) => setTimeout(resolve, 2000));
            // const availableDays = await page.$$eval('#CommercialInvoice_expectedShipmentDate_day option',(options) => options.map((option) => option.value));
            // console.log(`Available days for month ${newMonth}: ${availableDays.join(', ')}`);
            // console.log(
            //   `Trying to select day: ${newDay.toString().padStart(2, '0')}`
            // );
            // if (availableDays.includes(newDay.toString().padStart(2, '0'))) {
            //   await page.select(
            //     '#CommercialInvoice_expectedShipmentDate_day',
            //     newDay.toString().padStart(2, '0')
            //   );
            // } else if (availableDays.includes(newDay.toString())) {
            //   // In case the dropdown doesn't use padded days, try without padding
            //   console.log(`Trying to select day without padding: ${newDay}`);
            await page.select(
              '#CommercialInvoice_expectedShipmentDate_day',
              newDay.toString()
            );
            // } else {
            //   console.error(`Day ${newDay} is not available for month ${newMonth}`);
            // }

            // Step 6: Set the year
            await page.select(
              '#CommercialInvoice_expectedShipmentDate_year',
              newYear.toString()
            );

            // Step 7: Manually trigger change events for the dropdowns
            await page.evaluate(() => {
              document
                .querySelector('#CommercialInvoice_expectedShipmentDate_month')
                ?.dispatchEvent(new Event('change'));

              document
                .querySelector('#CommercialInvoice_expectedShipmentDate_day')
                ?.dispatchEvent(new Event('change'));

              document
                .querySelector('#CommercialInvoice_expectedShipmentDate_year')
                ?.dispatchEvent(new Event('change'));
            });

            // Step 8: Log the final expected shipment date
            console.log(
              `Updated expected shipment date: ${newMonth}/${newDay
                .toString()
                .padStart(2, '0')}/${newYear}`
            );

            // Step 8: Wait for and get the selected month, day, and year from the dropdowns
            const expectedMonth = await page.$eval(
              '#CommercialInvoice_expectedShipmentDate_month option:checked',
              (el) => el.value // Get the value of the selected month
            );
            const expectedDay = await page.$eval(
              '#CommercialInvoice_expectedShipmentDate_day option:checked',
              (el) => el.value // Get the value of the selected day
            );
            const expectedYear = await page.$eval(
              '#CommercialInvoice_expectedShipmentDate_year option:checked',
              (el) => el.value // Get the value of the selected year
            );
            // Use backticks for template literals to interpolate the values
            const expectedDate = `${expectedMonth}/${expectedDay}/${expectedYear}`;

            console.log(expectedDate);
            // 	FCR/HAWB
            await page.waitForSelector(
              '#CommercialInvoice_reference__2_propertyValue',
              { visible: true }
            );

            await page.click('#CommercialInvoice_reference__2_propertyValue', {
              clickCount: 3,
            });

            await page.type(
              '#CommercialInvoice_reference__2_propertyValue',
              boNo
            );
            //Build
            // Wait for the anchor link to be available on the page
            await page.waitForSelector(
              'a[href="javascript:jumpToStep(\'Build\')"]'
            );

            // Select the anchor link by its href attribute
            const buildLink = await page.$(
              'a[href="javascript:jumpToStep(\'Build\')"]'
            );

            if (buildLink) {
              // Click on the link
              await buildLink.click();
            }

            await new Promise((resolve) => setTimeout(resolve, 5000));
            // GET INVOICE TOTAL FROM TABLE BY TEXT (DYNAMIC TABLE POSITION)
            await page.waitForSelector('table.pagecolor');

            const invoiceTotalText = await page.evaluate(() => {
              const tables = Array.from(document.querySelectorAll('table.pagecolor'));

              for (const table of tables) {
                const rows = Array.from(table.querySelectorAll('tr'));

                for (const row of rows) {
                  const cells = Array.from(row.querySelectorAll('td'));

                  const labelCell = cells.find((td) =>
                    td.innerText.replace(/\s+/g, ' ').trim().includes('Invoice Total')
                  );

                  if (labelCell && cells.length > 0) {
                    // Last td contains amount
                    const amount =
                      cells[cells.length - 1].innerText.replace(/,/g, '').trim();

                    return amount;
                  }
                }
              }

              return null;
            });

            console.log('Invoice Total from page:', invoiceTotalText);
            // ======================================================
            // SAVE EXTRACTED VALUE INTO DB COLUMN -> gtnInvQty
            // ======================================================

            await this.inputRepo.update(
              { ciNumber: ciNo }, // condition
              {
                gtnInvQty: invoiceTotalText || '0.00',
              }
            );

            console.log(
              `GTN Invoice Qty updated in DB: ${invoiceTotalText}`
            );
            // ======================================================
            // MATCH WITH DB VALUE
            // crm_inv_qty already coming from DB
            // ======================================================

            const dbAmount = Number(
              String(crmInvQty).replace(/,/g, '').trim()
            ).toFixed(2);

            const pageAmount = Number(
              String(invoiceTotalText).replace(/,/g, '').trim()
            ).toFixed(2);

            console.log('DB Amount:', dbAmount);
            console.log('Page Amount:', pageAmount);

            const isPriceMatched = dbAmount === pageAmount;

            if (isPriceMatched) {
              console.log('✅ Price matched. Proceeding with approval process.');
            } else {
              console.log('❌ Price mismatch.');
              // return
              console.log(
                `DB: ${dbAmount} | PAGE: ${pageAmount}`
              );
            }
            // Additional terms
            // Wait for the anchor link to be available on the page
            await page.waitForSelector(
              'a[href="javascript:jumpToStep(\'AdditionalTerms\')"]'
            );
            // Select the anchor link by its href attribute
            const additionalTermsLink = await page.$(
              'a[href="javascript:jumpToStep(\'AdditionalTerms\')"]'
            );
            if (additionalTermsLink) {
              // Click on the link
              await additionalTermsLink.click();
            }
            await new Promise((resolve) => setTimeout(resolve, 5000));
            // Select all checkboxes
            const checkboxSelectors = [
              'input[name="CommercialInvoice_phrase__1_ackOfTerm_checkbox"]',
              'input[name="CommercialInvoice_phrase__2_ackOfTerm_checkbox"]',
              'input[name="CommercialInvoice_phrase__3_ackOfTerm_checkbox"]',
            ];

            // for (const selector of checkboxSelectors) {
            //   // Check if the checkbox is already selected
            //   const isChecked = await page.$eval(
            //     selector,
            //     (checkbox: HTMLInputElement) => checkbox.checked
            //   );

            //   // If not checked, click the checkbox to select it
            //   if (!isChecked) {
            //     await page.click(selector);
            //     console.log(`Selected checkbox: ${selector}`);
            //   }
            // }
            for (const selector of checkboxSelectors) {
              // Check if the checkbox is already selected
              const isChecked = await page.$eval(selector, (checkbox) => {
                return (checkbox as HTMLInputElement).checked;
              });

              // If not checked, click the checkbox to select it
              if (!isChecked) {
                await page.click(selector);
                console.log(`Selected checkbox: ${selector}`);
              }
            }
            await new Promise((resolve) => setTimeout(resolve, 1000));
            // Loading Port
            const loadingPort = loadPort;

            await page.waitForSelector(
              'input[name="CommercialInvoice_portOfLoading"]',
              { visible: true }
            );

            await page.click(
              'input[name="CommercialInvoice_portOfLoading"]',
              { clickCount: 3 }
            );

            await page.type(
              'input[name="CommercialInvoice_portOfLoading"]',
              loadingPort
            );

            // Discharge Port
            await new Promise((resolve) => setTimeout(resolve, 1000));

            const disPort = dischargePort;

            await page.waitForSelector(
              'input[name="CommercialInvoice_portOfDischarge"]',
              { visible: true }
            );

            await page.click(
              'input[name="CommercialInvoice_portOfDischarge"]',
              { clickCount: 3 }
            );

            await page.type(
              'input[name="CommercialInvoice_portOfDischarge"]',
              disPort
            );
            // vessel name
            await page.waitForSelector(
              'input[name="CommercialInvoice_vesselName"]',
              { visible: true }
            );

            await page.click(
              'input[name="CommercialInvoice_vesselName"]',
              { clickCount: 3 }
            );

            await page.type(
              'input[name="CommercialInvoice_vesselName"]',
              vesselName
            );
            // Actual Dispatch date
            await new Promise((resolve) => setTimeout(resolve, 1000));
            const currentDate1 = new Date(
              `${expectedYear}-${expectedMonth}-${expectedDay}`
            );
            currentDate1.setDate(currentDate1.getDate() + 7);
            const newMonth1 = currentDate1.getMonth() + 1; // Months are 0-based
            const newDay1 = currentDate1.getDate();
            const newYear1 = currentDate1.getFullYear();
            console.log(
              `Updated Actual Dispatch date: ${newMonth1}/${newDay1}/${newYear1}`
            );

            await page.select(
              '#CommercialInvoice_actualShipDate_month',
              newMonth1.toString()
            );
            await page.select(
              '#CommercialInvoice_actualShipDate_day',
              newDay1.toString()
            );
            await page.select(
              '#CommercialInvoice_actualShipDate_year',
              newYear1.toString()
            );

            // Manually trigger the 'change' events for the dropdowns to sync the form
            await page.evaluate(() => {
              document
                .querySelector('#CommercialInvoice_actualShipDate_month')!
                .dispatchEvent(new Event('change'));

              document
                .querySelector('#CommercialInvoice_actualShipDate_day')!
                .dispatchEvent(new Event('change'));

              document
                .querySelector('#CommercialInvoice_actualShipDate_year')!
                .dispatchEvent(new Event('change'));
            });

            // Get the values of the selected month, day, and year
            const actualMonth = await page.$eval(
              '#CommercialInvoice_actualShipDate_month option:checked',
              (el) => el.value
            );
            const actualDay = await page.$eval(
              '#CommercialInvoice_actualShipDate_day option:checked',
              (el) => el.value
            );
            const actualYear = await page.$eval(
              '#CommercialInvoice_actualShipDate_year option:checked',
              (el) => el.value
            );
            console.log(
              `Actual shipment date set: ${actualMonth}/${actualDay}/${actualYear}`
            );

            // Estimated arrival date
            // const currentDate2 = new Date(
            //   `${expectedYear}-${expectedMonth}-${expectedDay}`
            // );
            // currentDate2.setDate(currentDate2.getDate() + 30);
            // const newMonth2 = currentDate2.getMonth() + 1; // Months are 0-based
            // const newDay2 = currentDate2.getDate();
            // const newYear2 = currentDate2.getFullYear();
            // console.log(
            //   `Updated Arrival Dispatch date: ${newMonth2}/${newDay2}/${newYear2}`
            // );

            // await page.select(
            //   '#CommercialInvoice_estimatedArrivalDate_month',
            //   newMonth2.toString()
            // );
            // await page.select(
            //   '#CommercialInvoice_estimatedArrivalDate_day',
            //   newDay2.toString()
            // );
            // await page.select(
            //   '#CommercialInvoice_estimatedArrivalDate_year',
            //   newYear2.toString()
            // );

            // // Manually trigger the 'change' events for the dropdowns to sync the form
            // await page.evaluate(() => {
            //   document
            //     .querySelector('#CommercialInvoice_estimatedArrivalDate_month')
            //     .dispatchEvent(new Event('change'));
            //   document
            //     .querySelector('#CommercialInvoice_estimatedArrivalDate_day')
            //     .dispatchEvent(new Event('change'));
            //   document
            //     .querySelector('#CommercialInvoice_estimatedArrivalDate_year')
            //     .dispatchEvent(new Event('change'));
            // });
            // Estimated Arrival Date
            await new Promise((resolve) => setTimeout(resolve, 2000));
            const arrivalDate = new Date(
              `${expectedYear}-${expectedMonth}-${expectedDay}`
            );
            // Add +7 for departure, then +7 (air) or +30 (ocean)
            const isAir = vesselName && vesselName.toLowerCase().includes('air');
            arrivalDate.setDate(arrivalDate.getDate() + 7 + (isAir ? 7 : 30));

            const arrMonth = arrivalDate.getMonth() + 1;
            const arrDay = arrivalDate.getDate();
            const arrYear = arrivalDate.getFullYear();

            console.log(
              `Estimated Arrival date set: ${arrMonth}/${arrDay}/${arrYear} (${vesselName.toUpperCase()})`
            );

            await page.select(
              '#CommercialInvoice_estimatedArrivalDate_month',
              arrMonth.toString()
            );
            await page.select(
              '#CommercialInvoice_estimatedArrivalDate_day',
              arrDay.toString()
            );
            await page.select(
              '#CommercialInvoice_estimatedArrivalDate_year',
              arrYear.toString()
            );

            await page.evaluate(() => {
              ['month', 'day', 'year'].forEach((part) => {
                document
                  .querySelector(`#CommercialInvoice_estimatedArrivalDate_${part}`)
                  ?.dispatchEvent(new Event('change'));
              });
            });

            console.log(`Actual Arrival date set: ${arrMonth}/${arrDay}/${arrYear}`);
            // Get the values of the selected month, day, and year for the arrival date
            const arrivalMonth = await page.$eval(
              '#CommercialInvoice_estimatedArrivalDate_month option:checked',
              (el) => el.value
            );
            const arrivalDay = await page.$eval(
              '#CommercialInvoice_estimatedArrivalDate_day option:checked',
              (el) => el.value
            );
            const arrivalYear = await page.$eval(
              '#CommercialInvoice_estimatedArrivalDate_year option:checked',
              (el) => el.value
            );
            console.log(
              `Actual Arrival date: ${arrivalMonth}/${arrivalDay}/${arrivalYear}`
            );

            // Parties
            // Wait for the anchor link to be available on the page
            await page.waitForSelector('a[href="javascript:jumpToStep(\'Party\')"]');
            // Select the anchor link by its href attribute
            const partiesTermsLink = await page.$(
              'a[href="javascript:jumpToStep(\'Party\')"]'
            );
            if (partiesTermsLink) {
              // Click on the link
              await partiesTermsLink.click();
            }
            await new Promise((resolve) => setTimeout(resolve, 3000));
            // Step 2: Go to the select element based on typeShip
            // Step 2: Go to the select element based on vessel name
            if (isAir) {
              // For air shipment, select "Seller"
              await page.select('#CommercialInvoice_PODCreator', 'Seller');
              console.log('Vessel is Air — POD Creator set to Seller.');
              // LOOK UP
              await page.waitForSelector('.searchbuttontext');
              // Click on the link
              await page.click('.searchbuttontext');
              await new Promise((resolve) => setTimeout(resolve, 1000));
              // Get the iframes available on the page
              const frames = await page.frames();

              // Log the URLs of all iframes for debugging
              console.log('Available iframes:');
              frames.forEach((frame) => {
                console.log(frame.url());
              });

              const iframeHandle = await page.waitForSelector(
                'iframe[src*="ProviderPartyPopUp.jsp"]'
              );
              if (iframeHandle) {
                console.log('found Iframe');

                // Get the iframe's content frame
                const iframe = await iframeHandle.contentFrame();
                await new Promise((resolve) => setTimeout(resolve, 1000));

                if (iframe) {
                  // Wait for the input field to be available
                  await iframe.waitForSelector('input[name="PartyNameSearchString"]');

                  // Type the search string into the input field
                  await iframe.type('input[name="PartyNameSearchString"]', 'Shahi');

                  // Wait for the search button to be available and click it
                  await iframe.waitForSelector(
                    'input[type="button"][onclick*="submitUserAction(\'Search\')"]'
                  );
                  await iframe.click(
                    'input[type="button"][onclick*="submitUserAction(\'Search\')"]'
                  );
                  await new Promise((resolve) => setTimeout(resolve, 5000));
                  await iframe.waitForSelector('a[href="#"][onclick*="setAddress"]');
                  await iframe.click('a[href="#"][onclick*="setAddress"]');
                } else {
                  console.log('Unable to access the iframe content');
                }
              } else {
                console.log('Iframe not found');
              }
            } else {
              // For ocean shipment, no change (Consolidator by default)
              console.log(
                'Vessel is Ocean — Consolidator (LSP) is selected by default.'
              );
            }

            await new Promise((resolve) => setTimeout(resolve, 1000));
            // Preview
            await page.waitForSelector('a[href="javascript:jumpToStep(\'Review\')"]');
            // Select the anchor link by its href attribute
            const previewTermsLink = await page.$(
              'a[href="javascript:jumpToStep(\'Review\')"]'
            );
            if (previewTermsLink) {
              // Click on the link
              await previewTermsLink.click();
            }
            // validate
            await new Promise((resolve) => setTimeout(resolve, 5000));
            // Trigger the onclick event using JavaScript execution
            await page.evaluate(() => {
              const button = document.querySelector(
                'input[value="Validate"].styledActionButton'
              ) as HTMLInputElement;
              if (button) {
                button.click(); // Simulate a click, which will trigger the onclick event
              }
            });
            await new Promise((resolve) => setTimeout(resolve, 8000));

            // //APPROVE
            // // Check if multiple "Approve" buttons exist, click only the first one
            // const approveButtons = await page.$$('input[value="Approve"].styledActionButton');
            // if (approveButtons && approveButtons.length > 0) {
            //   console.log(`Found ${approveButtons.length} Approve button(s), clicking the first one...`);
            //   await approveButtons[0].click();
            // await new Promise((resolve) => setTimeout(resolve, 5000));
            // // Prepare to automatically accept the popup that appears after clicking OK
            // page.once('dialog', async (dialog) => {
            //   console.log(`Popup detected: ${dialog.message()}`);
            //   await dialog.accept();
            //   console.log('Popup accepted');
            // });
            // await new Promise((resolve) => setTimeout(resolve, 8000));

            // // Check for popup "OK" button and click it
            // const okButton = await page.$('input[value="Ok"].styledActionButton');
            // if (okButton) {
            //   console.log('Clicking popup OK button...');
            //   await okButton.click();
            //   await new Promise((resolve) => setTimeout(resolve, 8000));
            // }

            // // After Approve and Ok → download the PDF
            // console.log('Proceeding to download PDF after Approve...');
            // ======================================================
            // APPROVE ONLY IF PRICE MATCHED
            // ======================================================

            if (isPriceMatched) {
              console.log('✅ Price matched → Approving document');
              //APPROVE
              // Check if multiple "Approve" buttons exist, click only the first one
              const approveButtons = await page.$$('input[value="Approve"].styledActionButton');
              if (approveButtons && approveButtons.length > 0) {
                console.log(`Found ${approveButtons.length} Approve button(s), clicking the first one...`);
                await approveButtons[0].click();
                await new Promise((resolve) => setTimeout(resolve, 5000));
                // Prepare to automatically accept the popup that appears after clicking OK
                page.once('dialog', async (dialog) => {
                  console.log(`Popup detected: ${dialog.message()}`);
                  await dialog.accept();
                  console.log('Popup accepted');
                });
                await new Promise((resolve) => setTimeout(resolve, 8000));

                // Check for popup "OK" button and click it
                const okButton = await page.$('input[value="Ok"].styledActionButton');
                if (okButton) {
                  console.log('Clicking popup OK button...');
                  await okButton.click();
                  await new Promise((resolve) => setTimeout(resolve, 8000));
                }

                // After Approve and Ok → download the PDF
                console.log('Proceeding to download PDF after Approve...');
              }
              await new Promise((resolve) => setTimeout(resolve, 8000));

              // Wait for the "Print / PDF" button and click it
              const printButton1 = await page.waitForSelector(
                'button.btn-menu.popupmenu-trigger[title="Print / PDF"]',
                { visible: true }
              );

              await page.evaluate((btn) => btn.click(), printButton1!);

              console.log('Clicking "Print / PDF"');

              // Wait for the PDF option and click it
              await new Promise((resolve) => setTimeout(resolve, 5000));
              const viewPdfOption1 = await page.waitForSelector(
                'a[href^="javascript:loadDocumentPDF"][role="menuitem"]',
                { visible: true }
              );

              await viewPdfOption1!.click();

              console.log('Clicked view PDF option');
              if (viewPdfOption1) {
                console.log('Hovered over the second matching element.');
                await new Promise((resolve) => setTimeout(resolve, 3000));
                console.log('View PDF option clicked.');
                // Wait longer after the click to ensure the request is captured
                await new Promise((resolve) => setTimeout(resolve, 5000));
                if (pdfUrlINV) {
                  console.log('PDF URL captured:', pdfUrlINV);
                  // Get cookies for the request
                  const cookies = await page.cookies();
                  // const fileName1 = `${3424014633}PL.pdf`; //ci_number// Adjust file name for Packing List
                  const fileName1 = `${ciNo}_IN.pdf`;
                  await this.downloadPdf(pdfUrlINV, fileName1, cookies);
                  // await this.handlePDFDownload(req);
                  await new Promise((resolve) => setTimeout(resolve, 5000));

                  // Close the modal
                  const closeButtonSelector1 = 'button[title="Close"]';
                  await page.waitForSelector(closeButtonSelector1, {
                    visible: true,
                  });
                  const closeButton = await page.$(closeButtonSelector1);
                  if (closeButton) {
                    await closeButton.click();
                    console.log('Close button clicked.');
                  }
                }
                if (typeShip?.toLowerCase() !== 'air') {
                  console.log('Completed Successfully!!!');

                  await this.inputRepo.update(
                    { ciNumber: ciNo },
                    {
                      status: 'COMPLETED',
                      completedAt: new Date(),
                    }
                  );

                  return { status: 'COMPLETED' };
                }
                // return { status: 'COMPLETED' };
              } else {
                const errorMessage = 'Error occurred during PDF handling';
                console.error(errorMessage);

                await this.inputRepo.update(
                  { ciNumber: ciNo },
                  {
                    status: 'FAILED',
                    remarks: errorMessage,
                  }
                );

                // return { status: 'FAILED', ciNo, remarks: errorMessage };
              }
              await new Promise((resolve) => setTimeout(resolve, 5000));

              // ======================================================
              // FORWARDER
              // ======================================================

              if (typeShip?.toLowerCase() === 'air') {

                console.log('Air shipment detected');

                // Wait for breadcrumb links
                await page.waitForSelector(
                  'article.main ul.breadcrumb li a',
                  {
                    visible: true,
                  }
                );

                // Click dynamic "Invoice Folder XXXXX" link
                await page.evaluate(() => {

                  const links = Array.from(
                    document.querySelectorAll(
                      'article.main ul.breadcrumb li a'
                    )
                  ) as HTMLAnchorElement[];

                  const invoiceFolderLink = links.find(link =>
                    link.href.includes('InvoiceFolder?key=')
                  );

                  if (invoiceFolderLink) {

                    invoiceFolderLink.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                    });

                    invoiceFolderLink.click();

                    console.log(
                      'Clicked Invoice Folder:',
                      invoiceFolderLink.href
                    );
                  }

                });

                await new Promise((resolve) => setTimeout(resolve, 5000));
                // Wait for the Documents table
                await page.waitForSelector('table.pagecolor', {
                  visible: true,
                });

                // Click "Forwarder\'s Cargo Receipt"
                await page.evaluate(() => {

                  // Get all links inside page
                  const links = Array.from(
                    document.querySelectorAll('a')
                  ) as HTMLAnchorElement[];

                  // Find the exact document link
                  const forwarderLink = links.find(link =>
                    link.textContent
                      ?.replace(/\s+/g, ' ')
                      .trim()
                      .includes("Forwarder's Cargo Receipt")
                  );

                  if (forwarderLink) {

                    forwarderLink.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                    });

                    forwarderLink.click();

                    console.log(
                      'Clicked Forwarder Cargo Receipt:',
                      forwarderLink.href
                    );

                  } else {

                    console.log(
                      "Forwarder's Cargo Receipt link not found"
                    );
                  }

                });

                await new Promise((resolve) => setTimeout(resolve, 5000));
                // =====================================================
                // SET DISPATCH DATE = EX FACTORY DATE
                // =====================================================

                await page.select(
                  '#ForwarderCargoReceipt_shippingDocumentTerms_dispatchDate_month',
                  exFactoryDate.month
                );

                await page.select(
                  '#ForwarderCargoReceipt_shippingDocumentTerms_dispatchDate_day',
                  exFactoryDate.day
                );

                await page.select(
                  '#ForwarderCargoReceipt_shippingDocumentTerms_dispatchDate_year',
                  exFactoryDate.year
                );

                // Trigger change event
                await page.evaluate(() => {
                  const yearDropdown = document.querySelector(
                    '#ForwarderCargoReceipt_shippingDocumentTerms_dispatchDate_year'
                  ) as HTMLSelectElement;

                  yearDropdown.dispatchEvent(
                    new Event('change', { bubbles: true })
                  );
                });

                console.log(
                  `Dispatch Date Set: ${exFactoryDate.month}/${exFactoryDate.day}/${exFactoryDate.year}`
                );
                await new Promise((resolve) => setTimeout(resolve, 3000));

                // =====================================================
                // SET ACTUAL DEPARTURE DATE = EX FACTORY DATE
                // =====================================================

                await page.select(
                  '#ForwarderCargoReceipt_actualShipDate_month',
                  exFactoryDate.month
                );

                await page.select(
                  '#ForwarderCargoReceipt_actualShipDate_day',
                  exFactoryDate.day
                );

                await page.select(
                  '#ForwarderCargoReceipt_actualShipDate_year',
                  exFactoryDate.year
                );

                // Trigger change event
                await page.evaluate(() => {
                  const yearDropdown = document.querySelector(
                    '#ForwarderCargoReceipt_actualShipDate_year'
                  ) as HTMLSelectElement;

                  yearDropdown.dispatchEvent(
                    new Event('change', { bubbles: true })
                  );
                });

                console.log(
                  `Actual Departure Date Set: ${exFactoryDate.month}/${exFactoryDate.day}/${exFactoryDate.year}`
                );
                await new Promise((resolve) => setTimeout(resolve, 5000));
                // =====================================================
                // CLICK ACKNOWLEDGEMENT CHECKBOX
                // =====================================================
                await page.waitForSelector(
                  'input[name="ForwarderCargoReceipt_shippingDocumentTerms_ackOfLogisticsPvdrStmtcheckbox"]',
                  {
                    visible: true,
                  }
                );

                await page.click(
                  'input[name="ForwarderCargoReceipt_shippingDocumentTerms_ackOfLogisticsPvdrStmtcheckbox"]'
                );

                console.log('Acknowledgement checkbox checked');

                // validate forwarder
                await new Promise((resolve) => setTimeout(resolve, 3000));
                // Trigger the onclick event using JavaScript execution
                await page.evaluate(() => {
                  const button = document.querySelector(
                    'input[value="Validate"].styledActionButton'
                  ) as HTMLInputElement;
                  if (button) {
                    button.click(); // Simulate a click, which will trigger the onclick event
                  }
                });
                await new Promise((resolve) => setTimeout(resolve, 8000));
                // now approve forwarder
                //APPROVE
                // Check if multiple "Approve" buttons exist, click only the first one
                const approveButtons = await page.$$('input[value="Approve"].styledActionButton');
                if (approveButtons && approveButtons.length > 0) {
                  console.log(`Found ${approveButtons.length} Approve button(s), clicking the first one...`);
                  await approveButtons[0].click();
                  await new Promise((resolve) => setTimeout(resolve, 5000));
                  // Prepare to automatically accept the popup that appears after clicking OK
                  page.once('dialog', async (dialog) => {
                    console.log(`Popup detected: ${dialog.message()}`);
                    await dialog.accept();
                    console.log('Popup accepted');
                  });
                  await new Promise((resolve) => setTimeout(resolve, 8000));

                  // Check for popup "OK" button and click it
                  const okButton = await page.$('input[value="Ok"].styledActionButton');
                  if (okButton) {
                    console.log('Clicking popup OK button...');
                    await okButton.click();
                    await new Promise((resolve) => setTimeout(resolve, 8000));
                  }

                  // After Approve and Ok → download the PDF
                  console.log('Proceeding to download PDF after Approve...');
                }
                console.log('Completed Successfully!!!');
                await this.inputRepo.update(
                  { ciNumber: ciNo },
                  {
                    status: 'COMPLETED',
                  }
                );
              }
            } else {
              console.log("Invoice already created")
              await this.inputRepo.update(
                { ciNumber: ciNo },
                {

                  remarks: 'Invoice Already Exists.',
                }
              )
            }
          } else {
            // Wait for the "Print / PDF" button and click it
            const printButton1 = await page.waitForSelector(
              'button.btn-menu.popupmenu-trigger[title="Print / PDF"]',
              { visible: true }
            );

            await page.evaluate((btn) => btn.click(), printButton1!);

            console.log('Clicking "Print / PDF"');

            // Wait for the PDF option and click it
            await new Promise((resolve) => setTimeout(resolve, 5000));
            const viewPdfOption1 = await page.waitForSelector(
              'a[href^="javascript:loadDocumentPDF"][role="menuitem"]',
              { visible: true }
            );

            await viewPdfOption1!.click();

            console.log('Clicked view PDF option');
            if (viewPdfOption1) {
              console.log('Hovered over the second matching element.');
              await new Promise((resolve) => setTimeout(resolve, 3000));
              console.log('View PDF option clicked.');
              // Wait longer after the click to ensure the request is captured
              await new Promise((resolve) => setTimeout(resolve, 5000));
              if (pdfUrlINV) {
                console.log('PDF URL captured:', pdfUrlINV);
                // Get cookies for the request
                const cookies = await page.cookies();
                // const fileName1 = `${3424014633}PL.pdf`; //ci_number// Adjust file name for Packing List
                const fileName1 = `${ciNo}_IN.pdf`;
                await this.downloadPdf(pdfUrlINV, fileName1, cookies);
                // await this.handlePDFDownload(req);
                await new Promise((resolve) => setTimeout(resolve, 5000));

                // Close the modal
                const closeButtonSelector1 = 'button[title="Close"]';
                await page.waitForSelector(closeButtonSelector1, {
                  visible: true,
                });
                const closeButton = await page.$(closeButtonSelector1);
                if (closeButton) {
                  await closeButton.click();
                  console.log('Close button clicked.');
                }
              }
              console.log('Completed Successfully!!!');

              await this.inputRepo.update(
                { ciNumber: ciNo },
                {
                  status: 'COMPLETED',
                  completedAt: new Date(),
                }
              );

              return { status: 'COMPLETED' };
            } else {
              const errorMessage = 'Error occurred during PDF handling';
              console.error(errorMessage);

              await this.inputRepo.update(
                { ciNumber: ciNo },
                {
                  status: 'FAILED',
                  remarks: errorMessage,
                }
              );

              return { status: 'FAILED', ciNo, remarks: errorMessage };
            }
          }
        }
        await new Promise((resolve) => setTimeout(resolve, 5000));
        // //print used for all before(21-05-2026)
        // // Wait for the "Print / PDF" button and click it
        // const printButton1 = await page.waitForSelector(
        //   'button.btn-menu.popupmenu-trigger[title="Print / PDF"]',
        //   { visible: true }
        // );

        // await page.evaluate((btn) => btn.click(), printButton1!);

        // console.log('Clicking "Print / PDF"');

        // // Wait for the PDF option and click it
        // await new Promise((resolve) => setTimeout(resolve, 5000));
        // const viewPdfOption1 = await page.waitForSelector(
        //   'a[href^="javascript:loadDocumentPDF"][role="menuitem"]',
        //   { visible: true }
        // );

        // await viewPdfOption1!.click();

        // console.log('Clicked view PDF option');
        // if (viewPdfOption1) {
        //   console.log('Hovered over the second matching element.');
        //   await new Promise((resolve) => setTimeout(resolve, 3000));
        //   console.log('View PDF option clicked.');
        //   // Wait longer after the click to ensure the request is captured
        //   await new Promise((resolve) => setTimeout(resolve, 5000));
        //   if (pdfUrlINV) {
        //     console.log('PDF URL captured:', pdfUrlINV);
        //     // Get cookies for the request
        //     const cookies = await page.cookies();
        //     // const fileName1 = `${3424014633}PL.pdf`; //ci_number// Adjust file name for Packing List
        //     const fileName1 = `${ciNo}INV.pdf`;
        //     await this.downloadPdf(pdfUrlINV, fileName1, cookies);
        //     // await this.handlePDFDownload(req);
        //     await new Promise((resolve) => setTimeout(resolve, 5000));

        //     // Close the modal
        //     const closeButtonSelector1 = 'button[title="Close"]';
        //     await page.waitForSelector(closeButtonSelector1, {
        //       visible: true,
        //     });
        //     const closeButton = await page.$(closeButtonSelector1);
        //     if (closeButton) {
        //       await closeButton.click();
        //       console.log('Close button clicked.');
        //     }
        //   }
        //   console.log('Completed Successfully!!!');
        //   await this.inputRepo.update(
        //     { ciNumber: ciNo },
        //     {
        //       status: 'COMPLETED',
        //     }
        //   );
        //   return { status: 'COMPLETED' };
        // } else {
        //   const errorMessage = 'Error occurred during PDF handling';
        //   console.error(errorMessage);

        //   await this.inputRepo.update(
        //     { ciNumber: ciNo },
        //     {
        //       status: 'FAILED',
        //       remarks: errorMessage,
        //     }
        //   );

        //   return { status: 'FAILED', ciNo, remarks: errorMessage };
        // }
      } catch (error) {
        const err = error as Error;

        await this.inputRepo.update(
          { ciNumber: ciNo },
          {
            status: 'FAILED',
            remarks: err.message || 'Error clicking invoice number',
          }
        );

        return {
          status: 'FAILED',
          ciNo,
          remarks: err.message,
        };
      }
    } catch (error) {
      const err = error as Error;

      await this.inputRepo.update(
        { ciNumber: ciNo },
        {
          status: 'FAILED',
          remarks: err.message || 'Error',
        }
      );

      return {
        status: 'FAILED',
        ciNo,
        remarks: err.message,
      };
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }





  async callGtn(req: any): Promise<any> {
    console.log(req, 'kjvhibjknkln');
    try {
      for (let i = 0; i < req.boNo.length; i++) {
        await this.columbiaGtn(
          req.boNo[i],
          req.ciNo[i],
          req.ansNo[i],
          req.loadPort[i],
          req.loadPortCountry[i],
          req.dischargePort[i],
          req.dischargePortCountry[i],
          req.vesselName[i],
          req.typeShip[i],
          req.idr[i],
          req.invoiceIssueDate[i],
          req.crmInvQty[i]
        );
      }
    } catch (error) {
      console.error(error, '----error');
      throw error;
    }
  }

  async downloadFileExcel(res: Response): Promise<any> {
    try {
      const templatePath = resolve(
        __dirname,
        '..',
        '..',
        '..',
        'downloads',
        'COLUMBIA-GTN.xlsx'
      );
      console.log('templatePath', templatePath);

      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(templatePath);

      // const worksheet = workbook.getWorksheet(1);

      res.setHeader(
        'Content-Disposition',
        'attachment; filename=COLUMBIA-GTN.xlsx'
      );
      res.setHeader(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );

      await workbook.xlsx.write(res);

      res.end();
    } catch (error) {
      const err = error as Error;

      console.error('Error processing the Excel file:', err);

      res.status(500).json({
        success: false,
        message:
          'An error occurred while generating the file: ' + err.message,
      });
    }
  }

  async uploadFileBot(): Promise<any> {
    const browser = await puppeteer.launch({ headless: false });
    const page = await browser.newPage();
    await page.setViewport({ width: 1000, height: 600 });
    try {
      await page.goto(
        'https://auth.damco.com/adfs/ls/?wtrealm=https%3A%2F%2Fportal.damco.com&wctx=WsFedOwinState%3D2gwHxZ9kp2RVC8rrnzA4M05mpavEkpTBrwApyukh7fylMgrBBS8BwHXPMSU2z96EglaTIyJFXWSHFSvgz0oACDp6HYWsEm64KQXOm3S9OqdUi8pv_-GedV5o6eeHlWbx&wa=wsignin1.0'
      );
      await new Promise((resolve) => setTimeout(resolve, 3000));
      // Log in
      await page.type(
        'input#ctl00_ContentPlaceHolder1_UsernameTextBox',
        'SIVAKA'
      );
      await page.type(
        'input#ctl00_ContentPlaceHolder1_PasswordTextBox',
        'Shahi@111'
      );
      await page.waitForSelector(
        'input#ctl00_ContentPlaceHolder1_SubmitButton',
        { visible: true }
      );
      await page.click('input#ctl00_ContentPlaceHolder1_SubmitButton');

      await new Promise((resolve) => setTimeout(resolve, 3000));

      // shipper
      await page.waitForSelector('#MyDamcoMenu_navigation > li > a', {
        visible: true,
      });
      await page.click('#MyDamcoMenu_navigation > li > a');
      await new Promise((resolve) => setTimeout(resolve, 3000));

      // shipper
      await page.waitForSelector('#MyDamcoMenu_navigation > li > a', {
        visible: true,
      });
      await page.click('#MyDamcoMenu_navigation > li > a');
      await new Promise((resolve) => setTimeout(resolve, 3000));

      //document number
      // await page.setViewport({ width: 1000, height: 600 });
      const iframeElement = await page.waitForSelector('#applicationIframe');
      const mainFrame = await iframeElement!.contentFrame();
      await mainFrame!.waitForSelector('#quick_search_Doc_No', {
        visible: true,
      });
      await mainFrame!.type('#quick_search_Doc_No', 'MAA2091808');
      await new Promise((resolve) => setTimeout(resolve, 3000));

      // search
      await mainFrame!.waitForSelector('#searchDocNobtn', {
        visible: true,
      });
      await mainFrame!.click('#searchDocNobtn');
      await new Promise((resolve) => setTimeout(resolve, 3000));

      //Document management
      await mainFrame!.waitForSelector(
        '#dojox_grid__View_0 > div > div > div > div > table > tbody > tr > td:nth-child(5) > a > center > img',
        {
          visible: true,
        }
      );
      await mainFrame!.click(
        '#dojox_grid__View_0 > div > div > div > div > table > tbody > tr > td:nth-child(5) > a > center > img'
      );
      await new Promise((resolve) => setTimeout(resolve, 3000));

      const isSelectorPresent =
        (await page.$(
          '#DocManSearchOption > div.secbody > div > table:nth-child(2)'
        )) === null;

      if (isSelectorPresent) {
        console.log('Selector is present');
        //select all
        await mainFrame!.waitForSelector('#selectAllCheckBox', {
          visible: true,
        });
        await mainFrame!.click('#selectAllCheckBox');
        await new Promise((resolve) => setTimeout(resolve, 3000));

        //check
        await mainFrame!.waitForSelector('#mainSo0_0 > table > tbody', {
          visible: true,
        });
        console.log('Table is visible');
        await new Promise((resolve) => setTimeout(resolve, 3000));

        // await mainFrame.evaluate(() => {
        //   const rows = Array.from(
        //     document.querySelectorAll('#mainSo0_0 > table > tbody > tr')
        //   );
        //   const foundItems = [];
        //   console.log(rows, 'rows')

        //   // for (const row of rows) {
        //   //   console.log(';Hello')
        //   //   const spanElement = row.querySelector("td:nth-child(1)");
        //   //   if (spanElement) {
        //   //     const text = spanElement.textContent.trim();
        //   //     console.log(text, 'text')
        //   //     if (text === 'Commercial Invoice' || text === 'Packing List') {
        //   //       foundItems.push(text);
        //   //       console.log('Item found:', text);
        //   //     }
        //   //   }
        //   // }

        //   if (foundItems.length > 0) {
        //     console.log('Already exists:', foundItems.join(', '));
        //   } else {
        //     console.log('No items found.');
        //   }
        // });

        const rowCount = await mainFrame!.evaluate(() => {
          return document.querySelectorAll('#mainSo0_0 > table > tbody > tr')
            .length;
        });
        console.log('Number of rows:', rowCount);
        console.log('already out!!!!!');
        await new Promise((resolve) => setTimeout(resolve, 3000));

        // // // if(rowCount !== 3){
        // await mainFrame.waitForSelector(
        //   '#UpdTblId > tbody > tr > td:nth-child(1) > #DocManUploadDocumentAction_document',
        //   {
        //     visible: true,
        //   }
        // );
        // await mainFrame.select(
        //   '#UpdTblId > tbody > tr > td:nth-child(1) > #DocManUploadDocumentAction_document',
        //   '2'
        // );

        // await new Promise((resolve) => setTimeout(resolve, 3000));

        // await mainFrame.waitForSelector(
        //   '#UpdTblId > tbody > tr > td:nth-child(2) > #DocManUploadDocumentAction_document',
        //   {
        //     visible: true,
        //   }
        // );
        // await mainFrame.click(
        //   '#UpdTblId > tbody > tr > td:nth-child(2) > #DocManUploadDocumentAction_document'
        // );

        // await new Promise((resolve) => setTimeout(resolve, 3000));

        // await mainFrame.waitForSelector(
        //   '#UpdTblId > tbody > tr > td:nth-child(1) > #DocManUploadDocumentAction_document',
        //   {
        //     visible: true,
        //   }
        // );
        // await mainFrame.select(
        //   '#UpdTblId > tbody > tr > td:nth-child(1) > #DocManUploadDocumentAction_document',
        //   '4'
        // );

        // await new Promise((resolve) => setTimeout(resolve, 3000));
        // // }
      } else {
        console.log('Selector is not present');
        // // if(rowCount !== 3){
        await mainFrame!.waitForSelector(
          '#UpdTblId > tbody > tr > td:nth-child(1) > #DocManUploadDocumentAction_document',
          {
            visible: true,
          }
        );
        await mainFrame!.select(
          '#UpdTblId > tbody > tr > td:nth-child(1) > #DocManUploadDocumentAction_document',
          '2'
        );

        await new Promise((resolve) => setTimeout(resolve, 3000));

        await mainFrame!.waitForSelector('#DocManUploadDocumentAction_upload', {
          visible: true,
        });
        await mainFrame!.click('#DocManUploadDocumentAction_upload');

        // await mainFrame.waitForSelector(
        //   '#UpdTblId > tbody > tr > td:nth-child(2) > #DocManUploadDocumentAction_document',
        //   {
        //     visible: true,
        //   }
        // );
        // await mainFrame.click(
        //   '#UpdTblId > tbody > tr > td:nth-child(2) > #DocManUploadDocumentAction_document'
        // );

        // await new Promise((resolve) => setTimeout(resolve, 3000));

        // await mainFrame.waitForSelector(
        //   '#UpdTblId > tbody > tr > td:nth-child(1) > #DocManUploadDocumentAction_document',
        //   {
        //     visible: true,
        //   }
        // );
        // await mainFrame.select(
        //   '#UpdTblId > tbody > tr > td:nth-child(1) > #DocManUploadDocumentAction_document',
        //   '4'
        // );

        // await new Promise((resolve) => setTimeout(resolve, 3000));
        // // }
      }
      return 'true';
    } catch (error) {
      console.log(error);
    }
  }

  async getCiData(req: any): Promise<CommonResponseModel> {
    const ids = req; // adjust if needed
    console.log('Fetching PO details for:', ids);

    // Example DB fetch or mock response
    // const data = await this.inputRepo.find({
    //   where: { id: ids }, // if using TypeORM
    // });
    const data = await this.inputRepo.find({
      where: { id: In(ids) },
    });


    return new CommonResponseModel(true, data.length, 'PO Data fetched', data);
  }

  // async updateInputGtnStatus(req: ApproveInputIdReq) {
  //   // Here, implement your logic to change the record status from FAILED → OPEN
  //   // For example, using a repository/database:

  //   // Example pseudo-code:
  //   // await this.inputRepository.update(
  //   //   { id: In(req.id) },
  //   //   { status: 'OPEN' }
  //   // );

  //   console.log('Updating records with IDs:', req.id);

  //   // Return something useful if needed
  //   return { updatedIds: req.id };
  // }

  // async updateInputGtnStatus(
  //   req: ApproveInputIdReq
  // ): Promise<CommonResponseModel> {
  //   try {
  //     if (!req.id || !req.id.length) {
  //       return new CommonResponseModel(false, 0, 'No IDs provided');
  //     }

  //     // Fetch all records with FAILED status
  //     const records = await this.inputRepo.findBy({
  //       id: In(req.id),
  //       status: StatusEnum.FAILED,
  //     });

  //     if (!records.length) {
  //       return new CommonResponseModel(
  //         false,
  //         0,
  //         'No FAILED records found for given IDs'
  //       );
  //     }

  //     // Update status from FAILED → OPEN
  //     const updatedRecords: ColumbiaInputEntity[] = [];
  //     for (const record of records) {
  //       record.status = StatusEnum.OPEN;
  //       await this.inputRepo.save(record);
  //       updatedRecords.push(record);
  //     }

  //     const updatedIds = updatedRecords.map((r) => r.id);
  //     return new CommonResponseModel(
  //       true,
  //       1,
  //       'Records moved to OPEN successfully',
  //       updatedIds
  //     );
  //   } catch (err) {
  //     console.error('Error updating GTN status:', err);
  //     return new CommonResponseModel(false, 0, 'Failed to update records');
  //   }
  // }


  async getAccessToken() {
    const tokenUrl =
      'https://login.microsoftonline.com/30f52344-4663-4c2e-bab3-61bf24ebbed8/oauth2/v2.0/token';

    const params = new URLSearchParams();
    params.append('grant_type', 'client_credentials');
    params.append('client_id', '74758e13-4299-425b-b932-d5ec7a373fbb');
    params.append('client_secret', '3LM8Q~~MKjcbwhQDGr5BkvxY1.CzqNg8FnrzkaBh');
    params.append('scope', '44277d00-4f40-4519-9c45-0b829d7bff36/.default');

    const response = await axios.post(tokenUrl, params.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    console.log(response.data.access_token, "Token")
    return response.data.access_token;
  }

  // 2️⃣ Fetch order from H&M API
  async fetchOrderDetails(orderNo: string, seasonNo: string) {
    const token = await this.getAccessToken();

    const url = `https://gateway.hapi.hmgroup.com/supplier-data-integration/v1/OrderApi/${orderNo}/${seasonNo}`;

    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Ocp-Apim-Subscription-Key': '7bfdc1b1b0074b4790d81a093d0ecfc2',
        'Content-Type': 'application/json'
      }
    });

    console.log(JSON.stringify(response.data, null, 2), "API Fetched data");

    return response.data;
  }

  // 3️⃣ MAP → Convert to your TechPack final JSON format
  // async mapApiResponseToTechPackDynamic(apiResponse: any) {
  //   const order = apiResponse?.orderDetails?.[0];
  //   if (!order) return null;

  //   return {
  //     DocumentType: "TechPack",
  //     DocumentEntity: "nuuds",
  //     FileName: order.productNumber ? `${order.productNumber}.pdf` : "PDF Name",

  //     StyleInfo: {
  //       ImagePath: order.imagePath || "",
  //       ImageName: order.imageName || "",
  //       MaterialType: order.typeOfConstruction?.toLowerCase() || "",
  //       ProductGroup: order.productGroup || "",
  //       Subcategory: order.subCategory || "",
  //       FabricMaterial: order.fabricMaterial || "",
  //       Season: order.season || "",
  //       Brand: order.brand || "",
  //       BuyerRef: order.productNumber || "",
  //       SampleRef: order.sampleRef || "",
  //       PrintType: order.printType || "",
  //       WashType: order.washType || "",
  //       EmbroidaryType: order.embroidaryType || "",
  //       ArticleName: order.productNumber || "",
  //       PurchaseUom: order.purchaseUom || "",
  //       ArticleDescription: order.productDescription || "",
  //       Remarks: order.remarks || "",
  //       Gender: order.customsCustomerGroup || "",
  //       BuyerDivision: order.countryOfOrigin || "",
  //       CatalogPath: order.catalogPath || "",
  //       ColorCard: order.colorCard || "",
  //       SizeCard: order.sizeCard || "",
  //       ColorList: order.colorList || [],
  //       SizeList: order.sizeList || [],
  //       CreatedBy: order.createdBy || "",
  //       FlexFields: order.flexFields || [{ FFName: "", FFValue: "" }]
  //     },

  //     MaterialInfo: (order.materialInfo || []).map((m: any) => ({
  //       AlternateName: m.alternateName || "",
  //       ArticleName: m.articleName || "",
  //       Buyer: m.buyer || "",
  //       CatalogPath: m.catalogPath || "",
  //       FabricContent: m.fabricContent || [],
  //       ColorList: m.colorList || [],
  //       SizeList: m.sizeList || [],
  //       MaterialType: m.materialType?.toLowerCase() || "",
  //       ProductGroup: m.productGroup || "",
  //       Subcategory: m.subCategory || "",
  //       PurchaseUom: m.purchaseUom || "",
  //       Remarks: m.remarks || "",
  //       FlexFields: m.flexFields || [{ FFName: "", FFValue: "" }]
  //     })),

  //     BomInfo: {
  //       BomArticleName: order.productNumber || "",
  //       BuyerRef: order.productNumber || "",
  //       Description: order.productDescription || "",
  //       CurrencyCode: order.averageBuyPrice?.currencyISOCode || "",
  //       AsonDate: order.orderPlacedDate || "",
  //       Materials: (order.deliveries || []).flatMap(delivery =>
  //         delivery.articleDeliveries.flatMap(articleDelivery =>
  //           articleDelivery.packLists.map(pack => ({
  //             Article_Name: order.productNumber || "",
  //             ProductGroup: order.productGroup || "",
  //             SubCategory: order.subCategory || "",
  //             BodyType: order.typeOfConstruction || "",
  //             Placement: articleDelivery.articleNumber || "",
  //             ColorDependency: [articleDelivery.colour || ""],
  //             SizeDependency: [pack.sizeCode.split(' ')[0]], // clean size like "29/32"
  //             Consumption: {
  //               Qty: pack.solidQuantityPerSize || 0,
  //               ForItems: "",
  //               UOM: order.purchaseUom || ""
  //             },
  //             WastagePercentage: 0,
  //             SupplierCompanyCode: order.supplierCode || "",
  //             Rate: {
  //               Value: articleDelivery.articleCost?.amount || order.averageBuyPrice?.amount || 0,
  //               Currency_Code: articleDelivery.articleCost?.currencyISOCode || order.averageBuyPrice?.currencyISOCode || ""
  //             },
  //             Destinations: [{
  //               Destination: delivery.termsOfDelivery?.destinationLogisticsCountry?.name || ""
  //             }],
  //             SupplierRef: "",
  //             ProductionRemarks: ""
  //           }))
  //         )
  //       )
  //     }
  //   };
  // }

  //For sales order 
  // async mapApiResponseToPackageFields(apiResponse: any) {
  //   const order = apiResponse?.orderDetails?.[0];
  //   if (!order) return null;

  //   const orderNumberParts = order.orderNumber ? order.orderNumber.split("-") : ["", ""];
  //   const firstPart = orderNumberParts[0] || "";
  //   const secondPart = orderNumberParts[1] || "";

  //   // Helper to clean size
  //   const cleanSize = (size: string) => size.split(" ")[0];

  //   // Helper to format date to YYYY-MM-DD
  //   const formatDate = (dateStr: string) => {
  //     if (!dateStr) return "";
  //     return dateStr.split("T")[0];
  //   };

  //   // Helper to subtract days from a date
  //   const subtractDays = (dateStr: string, days: number) => {
  //     if (!dateStr) return "";
  //     const date = new Date(dateStr);
  //     date.setDate(date.getDate() - days);
  //     return date.toISOString().split("T")[0];
  //   };

  //   return {
  //     DocumentType: "SalesOrder",
  //     DocumentEntity: "StandardSalesOrder_H&M",
  //     FileName: order.productNumber ? `${order.productNumber}.pdf` : "PDF",
  //     SalesOrderInfo: [
  //       {
  //         manager: order.manager || "",
  //         divisionmanager: order.divisionManager || "",
  //         mainocno: order.orderNumber || "",
  //         shipunderporef: firstPart,
  //         category: order.category || "",
  //         buyer: order.orderCategory || "",
  //         buyerdivisiondept: secondPart,
  //         defaultset: "",
  //         usemyaddress: "",
  //         salesmanager: "",
  //         sourcingmanager: "",
  //         orderseason: order.season || "",
  //         currency: order.currencyISOCode || "",
  //         agentname: "",
  //         countryoforigin: order.countryOfOrigin || "",
  //         floorsetdate: formatDate(order.orderPlacedDate),
  //         orderfor: "",
  //         program: "",
  //         orderinitiationdate: formatDate(order.orderPlacedDate),
  //         speedcode: "",
  //         salescontract: "",
  //         paymentterms: order.termsOfPayment || "",
  //         consigneeaddress: "",
  //         lcnumber: "",
  //         notify1: "",
  //         notify2: "",
  //         forwarder: "",
  //         triminstructions: "",
  //         washinstructions: "",
  //         testinginstructions: "",
  //         fabricinstructions: "",
  //         packinginstructions: "",
  //         approvalinstructions: "",
  //         deliveryinfo: (order.deliveries || []).map((delivery: any) => {
  //           return (delivery.articleDeliveries || []).map((article: any) => {
  //             const articleInfo =
  //               (delivery.articles || []).find((a: any) => a.articleNumber === article.articleNumber) || {};
  //             const quantityBreakdown = (article.variants || []).map((variant: any) => ({
  //               color: articleInfo.colour || "",                // Use color from articles
  //               size: cleanSize(variant.sizeCode || ""),        // Clean size
  //               quantity: variant.quantity || 0,
  //               Units: order.purchaseUom || "PCS",
  //               sellingprice: articleInfo.articleCost?.amount || delivery.averageBuyPrice?.amount || 0
  //             }));



  //             const totalQuantity = quantityBreakdown.reduce((sum, item) => sum + item.quantity, 0);

  //             return {
  //               summarybuyerorderref: delivery.orderNumber || "",
  //               marketbuyerorderref: delivery.orderNumber || "",
  //               destinationbuyerorderref: delivery.orderNumber || "",
  //               deliverybuyerorderref: delivery.orderNumber || "",
  //               serviceocno: "",
  //               buyerorderdate: formatDate(delivery.timeOfDeliveryDate),
  //               ordertype: "Confirmed",
  //               blockbookingno: "",
  //               ocfactory: "",
  //               ocdeliverydate: subtractDays(delivery.timeOfDeliveryDate, 28), // 28 days before
  //               popackettargetdate: "",
  //               gacdate: "",
  //               modeofshipment: delivery.termsOfDelivery?.modeOfTransport || "Sea",
  //               buyerdeliverydate: formatDate(delivery.timeOfDeliveryDate),
  //               sealbydate: "",
  //               originalgacdate: "",
  //               rawmaterialeta: "",
  //               deliverycanceldate: "",
  //               countryoffinaldestination: delivery.termsOfDelivery?.destinationLogisticsCountry?.name || "",
  //               market: delivery.planningMarketCode || "",
  //               pcddate: subtractDays(delivery.timeOfDeliveryDate, 4), // 4 days before
  //               finaldestination: delivery.termsOfDelivery?.destinationLogisticsCountry?.name || "",
  //               sustainableorder: "",
  //               articlenamecode: "",
  //               deloccurrency: "",
  //               buyerstyleref: delivery.productNumber || "",
  //               orderqtydetails: {
  //                 totalquantity: totalQuantity,
  //                 packingtype: "",
  //                 packingcodesku: "",
  //                 quantitybreakdown: quantityBreakdown
  //               },
  //               linkblockbooking: "",
  //               sampleref: "",
  //               uom: "PCS",
  //               refstyleno: "",
  //               totalupchargeamount: 0,
  //               upchargecurrency: "",
  //               shiptoaddress: "",
  //               billto: "",
  //               deliveryterms: delivery.termsOfDelivery?.modeOfTransport || "Sea",
  //               portofloading: "",
  //               portofdischarge: "",
  //               htsnum: "",
  //               htscode: "",
  //               otherinstruction: "",
  //               tbaremarks: "",
  //               tbadate: formatDate(new Date().toISOString()),
  //               sam: 0,
  //               prodefficiency: 0,
  //               valueaddition: 0,
  //               flexfields: [
  //                 {
  //                   FFName: "",
  //                   FFValue: ""
  //                 }
  //               ]
  //             };
  //           })
  //         }
  //     ]
  //   };
  // }

  // async mapApiResponseToPackageFields(apiResponse: any) {
  //   const order = apiResponse?.orderDetails?.[0];
  //   if (!order) return null;

  //   const orderNumberParts = order.orderNumber ? order.orderNumber.split("-") : ["", ""];
  //   const firstPart = orderNumberParts[0] || "";
  //   const secondPart = orderNumberParts[1] || "";

  //   const cleanSize = (size: string) => size.split(" ")[0];
  //   const formatDate = (dateStr: string) => (dateStr ? dateStr.split("T")[0] : "");
  //   const subtractDays = (dateStr: string, days: number) => {
  //     if (!dateStr) return "";
  //     const date = new Date(dateStr);
  //     date.setDate(date.getDate() - days);
  //     return date.toISOString().split("T")[0];
  //   };

  //   const deliveryInfo = (order.deliveries || []).map((delivery: any) => {
  //     // Find the article info
  //     const articleInfo = (delivery.articles || [])[0] || {};

  //     // Build quantity breakdown for all variants of the article
  //     const quantityBreakdown = (delivery.articleDeliveries || []).flatMap((article: any) => {
  //       const articleInfo =
  //         (delivery.articles || []).find((a: any) => a.articleNumber === article.articleNumber) || {};

  //       return (article.variants || []).map((variant: any) => ({
  //         color: articleInfo.colour || articleInfo.color || "", // <-- FIXED HERE
  //         size: cleanSize(variant.sizeCode || ""),
  //         quantity: variant.quantity || 0,
  //         Units: order.purchaseUom || "PCS",
  //         sellingprice: articleInfo.articleCost?.amount || delivery.averageBuyPrice?.amount || 0
  //       }));
  //     });

  //     const totalQuantity = quantityBreakdown.reduce((sum, item) => sum + item.quantity, 0);

  //     return {
  //       summarybuyerorderref: delivery.orderNumber || "",
  //       marketbuyerorderref: delivery.orderNumber || "",
  //       destinationbuyerorderref: delivery.orderNumber || "",
  //       deliverybuyerorderref: delivery.orderNumber || "",
  //       serviceocno: "",
  //       buyerorderdate: formatDate(delivery.timeOfDeliveryDate),
  //       ordertype: "Confirmed",
  //       blockbookingno: "",
  //       ocfactory: "",
  //       ocdeliverydate: subtractDays(delivery.timeOfDeliveryDate, 28),
  //       popackettargetdate: "",
  //       gacdate: "",
  //       modeofshipment: delivery.termsOfDelivery?.modeOfTransport || "Sea",
  //       buyerdeliverydate: formatDate(delivery.timeOfDeliveryDate),
  //       sealbydate: "",
  //       originalgacdate: "",
  //       rawmaterialeta: "",
  //       deliverycanceldate: "",
  //       countryoffinaldestination: delivery.termsOfDelivery?.destinationLogisticsCountry?.name || "",
  //       market: delivery.planningMarketCode || "",
  //       pcddate: subtractDays(delivery.timeOfDeliveryDate, 4),
  //       finaldestination: delivery.termsOfDelivery?.destinationLogisticsCountry?.name || "",
  //       sustainableorder: "",
  //       articlenamecode: "",
  //       deloccurrency: "",
  //       buyerstyleref: delivery.productNumber || "",
  //       orderqtydetails: {
  //         totalquantity: totalQuantity,
  //         packingtype: "",
  //         packingcodesku: "",
  //         quantityBreakdown // here all variants in a single array
  //       },
  //       linkblockbooking: "",
  //       sampleref: "",
  //       uom: "PCS",
  //       refstyleno: "",
  //       totalupchargeamount: 0,
  //       upchargecurrency: "",
  //       shiptoaddress: "",
  //       billto: "",
  //       deliveryterms: delivery.termsOfDelivery?.modeOfTransport || "Sea",
  //       portofloading: "",
  //       portofdischarge: "",
  //       htsnum: "",
  //       htscode: "",
  //       otherinstruction: "",
  //       tbaremarks: "",
  //       tbadate: formatDate(new Date().toISOString()),
  //       sam: 0,
  //       prodefficiency: 0,
  //       valueaddition: 0,
  //       flexfields: [{ FFName: "", FFValue: "" }]
  //     };
  //   });

  //   return {
  //     DocumentType: "SalesOrder",
  //     DocumentEntity: "StandardSalesOrder_H&M",
  //     FileName: order.productNumber ? `${order.productNumber}.pdf` : "PDF",
  //     SalesOrderInfo: [
  //       {
  //         manager: order.manager || "",
  //         divisionmanager: order.divisionManager || "",
  //         mainocno: order.orderNumber || "",
  //         shipunderporef: firstPart,
  //         category: order.category || "",
  //         buyer: order.orderCategory || "",
  //         buyerdivisiondept: secondPart,
  //         defaultset: "",
  //         usemyaddress: "",
  //         salesmanager: "",
  //         sourcingmanager: "",
  //         orderseason: order.season || "",
  //         currency: order.currencyISOCode || "",
  //         agentname: "",
  //         countryoforigin: order.countryOfOrigin || "",
  //         floorsetdate: formatDate(order.orderPlacedDate),
  //         orderfor: "",
  //         program: "",
  //         orderinitiationdate: formatDate(order.orderPlacedDate),
  //         speedcode: "",
  //         salescontract: "",
  //         paymentterms: order.termsOfPayment || "",
  //         consigneeaddress: "",
  //         lcnumber: "",
  //         notify1: "",
  //         notify2: "",
  //         forwarder: "",
  //         triminstructions: "",
  //         washinstructions: "",
  //         testinginstructions: "",
  //         fabricinstructions: "",
  //         packinginstructions: "",
  //         approvalinstructions: "",
  //         deliveryInfo // each delivery has all variants in quantityBreakdown
  //       }
  //     ]
  //   };
  // }

  async mapApiResponseToPackageFields(apiResponse: any) {
    const order = apiResponse?.orderDetails?.[0];
    if (!order) return null;

    const orderNumberParts = order.orderNumber ? order.orderNumber.split("-") : ["", ""];
    const firstPart = orderNumberParts[0] || "";
    const secondPart = orderNumberParts[1] || "";

    const cleanSize = (size: string) => size.split(" ")[0];
    const formatDate = (dateStr: string) => (dateStr ? dateStr.split("T")[0] : "");
    const subtractDays = (dateStr: string, days: number) => {
      if (!dateStr) return "";
      const date = new Date(dateStr);
      date.setDate(date.getDate() - days);
      return date.toISOString().split("T")[0];
    };

    const deliveryInfo = (order.deliveries || []).map((delivery: any) => {

      // 🔥 FIX: USE order.articles instead of delivery.articles
      const findArticleInfo = (articleNumber: string) =>
        (order.articles || []).find((a: any) => a.articleNumber === articleNumber) || {};

      const quantityBreakdown = (delivery.articleDeliveries || []).flatMap((article: any) => {
        const articleInfo = findArticleInfo(article.articleNumber);

        return (article.variants || []).map((variant: any) => ({
          color: articleInfo.colour || articleInfo.color || "",     // <-- NOW CORRECT 🎉
          size: cleanSize(variant.sizeCode || ""),
          quantity: variant.quantity || 0,
          Units: order.purchaseUom || "PCS",
          sellingprice:
            articleInfo.articleCost?.amount ||
            delivery.averageBuyPrice?.amount ||
            0
        }));
      });

      // const totalQuantity = quantityBreakdown.reduce((sum, item) => sum + item.quantity, 0);
      const totalQuantity = quantityBreakdown.reduce(
        (sum: number, item: { quantity: number }) => sum + item.quantity,
        0
      );
      return {
        productNumber: "0008616C",
        orderNumber: firstPart,
        // summarybuyerorderref: firstPart || "",
        summarybuyerorderref: "0008616C-02",
        marketbuyerorderref: firstPart || "",
        destinationbuyerorderref: firstPart || "",
        deliverybuyerorderref: firstPart || "",
        serviceocno: "",
        buyerorderdate: formatDate(order.orderPlacedDate),
        ordertype: "Confirmed",
        blockbookingno: "",
        ocfactory: "",
        ocdeliverydate: subtractDays(delivery.timeOfDeliveryDate, 28),
        popackettargetdate: "",
        gacdate: "",
        modeofshipment: delivery.termsOfDelivery?.modeOfTransport || "",
        buyerdeliverydate: formatDate(delivery.timeOfDeliveryDate),
        sealbydate: "",
        originalgacdate: "",
        rawmaterialeta: "",
        deliverycanceldate: "",
        countryoffinaldestination:
          delivery.termsOfDelivery?.destinationLogisticsCountry?.name || "",
        market: delivery.planningMarketCode || "",
        pcddate: subtractDays(delivery.timeOfDeliveryDate, 4),
        finaldestination:
          delivery.termsOfDelivery?.destinationLogisticsCountry?.name || "",
        sustainableorder: "",
        articlenamecode: "",
        deloccurrency: "",
        // buyerstyleref: delivery.productNumber || "",
        buyerstyleref: "0008616C",
        orderqtydetails: {
          totalquantity: totalQuantity,
          packingtype: "",
          packingcodesku: "",
          quantityBreakdown
        },
        linkblockbooking: "",
        sampleref: "",
        uom: "PCS",
        refstyleno: "",
        totalupchargeamount: 0,
        upchargecurrency: "",
        shiptoaddress: "",
        billto: "",
        deliveryterms: delivery.termsOfDelivery?.modeOfTransport || "",
        portofloading: "",
        portofdischarge: "",
        htsnum: "",
        htscode: "",
        otherinstruction: "",
        tbaremarks: "",
        tbadate: "",
        sam: 0,
        prodefficiency: 0,
        valueaddition: 0,
        flexfields: [{ FFName: "", FFValue: "" }]
      };

    });

    return {
      DocumentType: "SalesOrder",
      DocumentEntity: "SalesOrderH&M",
      FileName: order.productNumber ? `${order.productNumber}.pdf` : "PDF",
      SalesOrderInfo: [
        {
          manager: order.manager || "",
          divisionmanager: order.divisionManager || "",
          mainocno: "0008616C-3-2026",
          shipunderporef: firstPart,
          category: order.category || "",
          buyer: order.orderCategory || "",
          buyerdivisiondept: secondPart,
          defaultset: "",
          usemyaddress: "",
          salesmanager: "",
          sourcingmanager: "",
          orderseason: "3-2026",
          currency: order.currencyISOCode || "USD",
          agentname: "",
          countryoforigin: order.countryOfOrigin || "",
          floorsetdate: formatDate(order.orderPlacedDate),
          orderfor: "",
          program: "",
          orderinitiationdate: formatDate(order.orderPlacedDate),
          speedcode: "",
          salescontract: "",
          paymentterms: order.termsOfPayment || "",
          consigneeaddress: "",
          lcnumber: "",
          notify1: "",
          notify2: "",
          forwarder: "",
          triminstructions: "",
          washinstructions: "",
          testinginstructions: "",
          fabricinstructions: "",
          packinginstructions: "",
          approvalinstructions: "",
          deliveryInfo
        }
      ]
    };
  }




  // 4️⃣ PUBLIC METHOD → CALL THIS FROM CONTROLLER
  async getMappedOrder(orderNo: string, seasonNo: string) {
    const orderJson = await this.fetchOrderDetails(orderNo, seasonNo);
    const finalJson = this.mapApiResponseToPackageFields(orderJson);
    return finalJson;
  }
}

