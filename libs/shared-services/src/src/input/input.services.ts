import axios, { AxiosRequestConfig } from 'axios';
import { CommonAxiosService } from '../common-axios';
import {
  ApproveInputIdReq,
  CommonResponseModel,
} from '../../../../shared-models/src/index';
export class INPUTservice extends CommonAxiosService {
  private getURLwithMainEndPoint(childUrl: string) {
    return '/col/' + childUrl;
  }

  async addInputData(req: any, config?: AxiosRequestConfig): Promise<any> {
    console.log('shared service', req);
    return await this.axiosPostCall(
      this.getURLwithMainEndPoint('addInputData'),
      req,
      config
    );
  }

  async deleteSelectedCheckData(
    req: any,
    config?: AxiosRequestConfig
  ): Promise<any> {
    // console.log(req.id, 'kjkjnk')
    return await this.axiosPostCall(
      this.getURLwithMainEndPoint('deleteSelectedCheckData'),
      req,
      config
    );
  }

  async getDropdownData(config?: AxiosRequestConfig): Promise<any> {
    console.log('hello');
    return await this.axiosPostCall(
      this.getURLwithMainEndPoint('getDropdownData'),
      config
    );
  }

  async getDropdownPortData(
    req: any,
    config?: AxiosRequestConfig
  ): Promise<any> {
    console.log(req, 'hi');
    return await this.axiosPostCall(
      this.getURLwithMainEndPoint('getDropdownPortData'),
      req,
      config
    );
  }

  async uploadFileBot(): Promise<any> {
    try {
      return await this.axiosPostCall(
        this.getURLwithMainEndPoint('uploadFileBot')
      );
    } catch (error) {
      console.log(error);
    }
  }

  async getDefaultData(req: any, config?: AxiosRequestConfig): Promise<any> {
    console.log(req, 'hi');
    return await this.axiosPostCall(
      this.getURLwithMainEndPoint('getDefaultData'),
      req,
      config
    );
  }

  async savePortAndCountryData(
    req: any,
    req1: any,
    config?: AxiosRequestConfig
  ): Promise<any> {
    console.log(req, 'hi');
    return await this.axiosPostCall(
      this.getURLwithMainEndPoint('savePortAndCountryData'),
      { req, req1 },
      config
    );
  }

  async deleteRecord1(req: any, config?: AxiosRequestConfig): Promise<any> {
    console.log(req.id, 'kjkjnk');
    return await this.axiosPostCall(
      this.getURLwithMainEndPoint('deleteRecord1'),
      req,
      config
    );
  }

  async deleteRecord(req: any, config?: AxiosRequestConfig): Promise<any> {
    console.log(req.id, 'kjkjnk');
    return await this.axiosPostCall(
      this.getURLwithMainEndPoint('deleteRecord'),
      req,
      config
    );
  }

  async getInputData() {
    console.log('shared service');
    return await this.axiosPostCall(
      this.getURLwithMainEndPoint('getInputData')
    );
  }

  async updateInputGtnStatus(
    req: ApproveInputIdReq,
    config?: AxiosRequestConfig
  ): Promise<any> {
    console.log('sghared serv', req);
    return await this.axiosPostCall(
      this.getURLwithMainEndPoint('updateInputGtnStatus'),
      req,
      config
    );
  }
  //upload file
  async saveExcelValuesToInput(
    req: any,
    config?: AxiosRequestConfig
  ): Promise<any> {
    // console.log('sghared serv',req)
    return await this.axiosPostCall(
      this.getURLwithMainEndPoint('saveExcelValuesToInput'),
      req,
      config
    );
  }

  async deleteInputData(id: number): Promise<boolean> {
    console.log(id, '--shared service delete');
    try {
      const response = await axios.delete(
        this.getURLwithMainEndPoint(`deleteInputData/${id}`)
      );
      return response.status === 200; // Check if the response status is OK
    } catch (error) {
      console.error('Delete error:', error);
      return false;
    }
  }

  // async uploadFileBot(): Promise<any> {
  //   try {
  //     return await this.axiosPostCall(
  //       this.getURLwithMainEndPoint('uploadFileBot')
  //     );
  //   } catch (error) {
  //     console.error('Delete error:', error);
  //   }
  // }
}
