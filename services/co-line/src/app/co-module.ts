import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MasterEntity } from './entity/master-entity';
import { ColumbiaInputEntity, DropdownColumbiaEntity } from './entity/input-entity';
import { columbiaService } from './co-service'
import { AuthController } from './co-controller';


@Module({
  imports: [TypeOrmModule.forFeature([ColumbiaInputEntity, MasterEntity, DropdownColumbiaEntity])],
  providers: [columbiaService],
  controllers: [AuthController], 
  exports: [columbiaService],
})
export class ColumbiaModule { }
