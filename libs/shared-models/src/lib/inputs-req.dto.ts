export class InputReq {  
    ciNumber: string;
    ansNumber: string;
    bookingNumber: string;
    loadingPort: string;
    dischargePort: string;
    crmInvQty:string;
    vesselName: string;
    typeOfShipment: string;
    // idr: string;
    invoiceIssueDate: string;
    // action: string;
  
    constructor(
      ciNumber: string = '',
      ansNumber: string = '',
      bookingNumber: string = '',
      loadingPort: string = '',
      dischargePort: string = '',
      crmInvQty: string='',
      vesselName: string = '',
      typeOfShipment: string = '',
      // idr: string = '',
      invoiceIssueDate: string = ''
      // action: string = ''
    ) {
      this.ciNumber = ciNumber;
      this.ansNumber = ansNumber;
      this.bookingNumber = bookingNumber;
      this.loadingPort = loadingPort;
      this.dischargePort = dischargePort;
      this.crmInvQty = crmInvQty;
      this.vesselName = vesselName;
      this.typeOfShipment = typeOfShipment;
      // this.idr = idr;
      this.invoiceIssueDate = invoiceIssueDate;
      // this.action = action;
    }
  }
  
  export class ApproveInputIdReq {
    id: number[];
  
    constructor(id: number[] = []) {
      this.id = id;
    }
  }
  