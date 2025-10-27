import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('countries_loading')
export class CountryLoading {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  country: string;
}
