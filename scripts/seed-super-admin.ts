import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { CreateSuperAdminUseCase } from '../src/domain/user/use-cases/create-super-admin.use-case';

async function seedSuperAdmin() {
    const appContext = await NestFactory.createApplicationContext(AppModule, {
        logger: ['error', 'warn', 'log'],
    });

    try {
        const createSuperAdminUseCase = appContext.get(CreateSuperAdminUseCase);

        const email = process.env.SUPER_ADMIN_EMAIL || 'super.admin@elevot.com';
        const password = process.env.SUPER_ADMIN_PASSWORD || 'StrongPassword@123';
        const fullName = process.env.SUPER_ADMIN_FULL_NAME || 'Super Admin';

        const saved = await createSuperAdminUseCase.execute({
            email,
            password,
            full_name: fullName,
        });

        Logger.log('🎉 Super admin seeded successfully');
        Logger.log('----------------------------------');
        Logger.log(`ID: ${saved.id}`);
        Logger.log(`Email: ${email}`);
        Logger.log(`Temporary Password: ${password}`);
        Logger.log('Please change this password after first login.');
    } catch (error) {
        console.log(error);
        Logger.error('❌ Failed to seed super admin:', error);
        process.exitCode = 1;
    } finally {
        await appContext.close();
    }
}

seedSuperAdmin();
