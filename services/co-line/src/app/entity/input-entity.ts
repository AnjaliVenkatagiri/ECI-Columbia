import { StatusEnum } from '../../../../../libs/shared-models/src/enum';
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('columbia_input_entity')
export class ColumbiaInputEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ name: 'ci_number', type: 'varchar' })
    ciNumber!: string;

    @Column({ name: 'ans_number', type: 'varchar' })
    ansNumber!: string;

    @Column({ name: 'booking_number', type: 'varchar' })
    bookingNumber!: string;

    @Column({ name: 'loading_port', type: 'varchar' })
    loadingPort!: string;

    // @Column({ name: 'operation', type: 'varchar' })
    // operation: string;

    @Column({ name: 'discharge_port', type: 'varchar' })
<<<<<<< HEAD
    dischargePort: string;

    @Column({ name: 'crm_inv_qty', type: 'varchar' })
    crmInvQty:string;

    @Column({ name: 'gtn_inv_qty', type: 'varchar' })
    gtnInvQty:string;
=======
    dischargePort!: string;
>>>>>>> 317dc1facbfada5d44ca0d721e2dc36c457685b6
    
    @Column({ name: 'vessel_name', type: 'varchar' })
    vesselName!: string;

    @Column({ name: 'type_of_shipment', type: 'varchar'})
    typeOfShipment!: string;

    // @Column({ name: 'idr', type: 'varchar'})
    // idr: string;

    @Column({ name: 'invoice_issue_date', type: 'date', nullable: true })
    invoiceIssueDate!: Date;

    @Column({ name: 'status', type: 'enum', enum: StatusEnum })
    status!: string;

    @Column({ name: 'country_discharge', type: 'varchar'})
    countryDischarge!: string;

    @Column({ name: 'frezze', type: 'varchar'})
    frezze!: string;

    @Column({ name: 'remarks', type: 'varchar'})
    remarks!: string;
    
    @CreateDateColumn({
        name: 'created_at',
        type: 'datetime'
    })
    createdAt!: Date;

    @Column({ name: 'is_active', type: 'tinyint'})
    isActive!: boolean;

}

@Entity('dropdown_columbia')
export class DropdownColumbiaEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ name: 'port', type: 'varchar' })
    port!: string;

    @Column({ name: 'country', type: 'varchar' })
    country!: string;

}