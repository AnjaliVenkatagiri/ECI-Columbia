import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('countries_discharge')
export class CountryDischarge {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  country: string;
}
