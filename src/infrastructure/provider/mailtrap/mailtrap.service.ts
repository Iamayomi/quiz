import { BadRequestException, Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { EnvironmentConfig } from "@/config";
import { MailerService } from "@nestjs-modules/mailer";
import axios from "axios";

const MAILTRAP_SEND_URL = "https://send.api.mailtrap.io/api/send";

@Injectable()
export class MailtrapEmailService {
  private readonly logger = new Logger(MailtrapEmailService.name);

  constructor(
    private readonly configService: ConfigService<EnvironmentConfig>,
    private readonly mailerService: MailerService
  ) {}

  /**
   * Send email notification.
   * Uses Mailtrap Email Sending API when MAILTRAP_API_TOKEN is set, otherwise SMTP.
   */
  async sendEmail(recipient: string, templateData: any): Promise<any> {
    if (!templateData.subject) {
      throw new BadRequestException("Email subject is required");
    }
    if (!templateData.html && !templateData.text) {
      throw new BadRequestException("Email content (html or text) is required");
    }

    this.logger.debug("Sending email notification", {
      recipient,
      subject: templateData.subject,
    });

    const apiToken = this.configService.get<string>("comm.email.api_token", {
      infer: true,
    });

    if (apiToken) {
      return this.sendEmailViaMailtrapApi(recipient, templateData, apiToken);
    }

    return await this.mailerService.sendMail({
      to: recipient,
      subject: templateData.subject,
      html: templateData.html,
      text: templateData.text,
    });
  }

  /**
   * Send email via Mailtrap Email Sending API (Api-Token auth).
   * @see https://docs.mailtrap.io/developers/sending/send-email-transactional
   */
  private async sendEmailViaMailtrapApi(
    recipient: string,
    templateData: any,
    apiToken: string
  ): Promise<{ success: boolean; message_ids?: string[] }> {
    const sender = this.configService.get("mailtrap.from_name", {
      infer: true,
    });
    if (!sender) {
      throw new BadRequestException("MAIL_SENDER (from address) is required");
    }
    const senderName =
      this.configService.get("mailtrap.from_name", {
        infer: true,
      }) || "Elevot APP";

    const payload = {
      from: { email: sender, name: senderName },
      to: [{ email: recipient }],
      subject: templateData.subject,
      ...(templateData.text && { text: templateData.text }),
      ...(templateData.html && { html: templateData.html }),
    };

    const { data } = await axios.post<{
      success: boolean;
      message_ids: string[];
    }>(MAILTRAP_SEND_URL, payload, {
      headers: {
        "Api-Token": apiToken,
        "Content-Type": "application/json",
      },
      timeout: 15_000,
    });

    return data;
  }
}
