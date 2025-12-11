import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SwaggerBootstrap } from './swagger.bootstrap';
import { ApplicationBootstrap } from './application.bootstrap';

/**
 * Bootstrap Module
 * Contains all bootstrap services and their dependencies
 */
@Module({
    imports: [ConfigModule],
    providers: [SwaggerBootstrap, ApplicationBootstrap],
    exports: [SwaggerBootstrap, ApplicationBootstrap]
})
export class BootstrapModule {}
