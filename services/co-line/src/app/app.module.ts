// import { Module } from '@nestjs/common';

// import { AppController } from './app.controller';
// import { AppService } from './app.service';

// @Module({
//   imports: [],
//   controllers: [AppController],
//   providers: [AppService],
// })
// export class AppModule {}


import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
// import { CrmModule } from './crm/crm.module';
// import { AuthController } from './crm/crm.controller';
// import typeOrmConfig from './database/server';
import { AppService } from './app.service';
import { ColumbiaInputEntity, DropdownColumbiaEntity } from './entity/input-entity';
import { MasterEntity } from './entity/master-entity';
import {ColumbiaModule} from './co-module'
import { AuthController } from './co-controller';

@Module({
  imports: [
    // TypeOrmModule.forRoot(typeOrmConfig),
    // CrmModule,
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: '172.20.50.169',
      port: 3306,
      username: 'internal_apps',
      password: 'Schemax@2023',
      database: 'internal_apps',
      entities: [ColumbiaInputEntity,DropdownColumbiaEntity],
      synchronize: false,
      logging: false,
    }),
    ColumbiaModule
    
  ],
  providers:[AppService],
  controllers: [AuthController],
})
export class AppModule {}

