import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MasterEntity } from './entity/master-entity';
import { ColumbiaInputEntity, DropdownColumbiaEntity } from './entity/input-entity';
import {columbiaService} from './co-service'


@Module({
  imports: [TypeOrmModule.forFeature([ColumbiaInputEntity,MasterEntity,DropdownColumbiaEntity])],
  providers: [columbiaService],
  exports: [columbiaService],
})
export class ColumbiaModule {}
