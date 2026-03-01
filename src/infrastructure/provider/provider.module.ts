import { Module } from "@nestjs/common";
import * as admin from "firebase-admin";
import { MailerModule } from "@nestjs-modules/mailer";
import { v2 as Cloudinary } from "cloudinary";
import {
  CLOUDINARY_SERVICE,
  EnvironmentConfig,
  FIREBASE_ADMIN,
} from "@/config";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { CloudinaryService } from "./cloudinary";
import { PayazaService } from "./payaza";
import { GeminiService } from "./gemini";
import { MailtrapEmailService } from "./mailtrap";

@Module({
  imports: [
    // Email: Mailtrap API (when MAILTRAP_API_TOKEN set) or SMTP via @nestjs-modules/mailer
    MailerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService<EnvironmentConfig>) => {
        const useApi = !!configService.get("mailtrap.api_token", {
          infer: true,
        });
        return {
          transport: useApi
            ? { jsonTransport: true } // No-op when using API; ProviderService sends via API
            : {
                host: configService.get("mailtrap.mail_host", {
                  infer: true,
                }),
                port: configService.get("mailtrap.mail_port", {
                  infer: true,
                }),
                secure: false,
                auth: {
                  user: configService.get("mailtrap.mail_user", {
                    infer: true,
                  }),
                  pass: configService.get("mailtrap.mail_pass", {
                    infer: true,
                  }),
                },
              },
          pool: false,
          defaults: {
            from: `"${configService.get("mailtrap.from_name", { infer: true }) || "Elovot APP"}" <${configService.get("mailtrap.from_email", { infer: true })}>`,
          },
        };
      },
    }),
  ],
  providers: [
    {
      provide: FIREBASE_ADMIN,
      inject: [ConfigService],
      useFactory: (configService: ConfigService<EnvironmentConfig>) => {
        const projectId = configService.get("firebase.project_id", {
          infer: true,
        });

        const clientEmail = configService.get("firebase.client_email", {
          infer: true,
        });

        const privateKey = configService.get("firebase.private_key", {
          infer: true,
        });

        if (!admin.apps.length) {
          admin.initializeApp({
            credential: admin.credential.cert({
              projectId,
              clientEmail,
              privateKey: privateKey.replace(/\\n/g, "\n"), // handle multiline env keys
            }),
          });
        }
        return admin;
      },
    },
    {
      provide: CLOUDINARY_SERVICE,
      inject: [ConfigService],
      useFactory: (configService: ConfigService<EnvironmentConfig>) => {
        const cloud_name = configService.get<string>("cloudinary.cloud_name", {
          infer: true,
        });
        const api_key = configService.get<string>("cloudinary.api_key", {
          infer: true,
        });
        const api_secret = configService.get<string>("cloudinary.api_secret", {
          infer: true,
        });
        Cloudinary.config({
          cloud_name,
          api_key,
          api_secret,
          secure: true,
        });

        return Cloudinary;
      },
    },
    CloudinaryService,
    PayazaService,
    GeminiService,
    MailtrapEmailService,
  ],

  exports: [
    FIREBASE_ADMIN,
    CLOUDINARY_SERVICE,
    CloudinaryService,
    PayazaService,
    GeminiService,
    MailtrapEmailService,
  ],
})
export class ProviderModule {}
