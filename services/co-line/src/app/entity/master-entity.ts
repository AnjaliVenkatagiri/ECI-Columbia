// import { StatusEnum } from 'shared-models';
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('master_entity')
export class MasterEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    
    @Column({ name: 'country', type: 'varchar' })
    country!: string;

    @Column({ name: 'style', type: 'varchar' })
    style!: string;

    @Column({ name: 'description', type: 'varchar' })
    description!: string;

    @Column({ name: 'short_description', type: 'varchar' })
    shortDescription!: string;

    @CreateDateColumn({
        name: 'created_at',
        type: 'datetime'
    })
    createdAt!: Date;

}