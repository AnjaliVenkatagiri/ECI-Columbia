import { StatusEnum } from "../enum"

export class Request{
    tabName: StatusEnum

    constructor(
        tabName: StatusEnum
    ){
        this.tabName = tabName
    }
}