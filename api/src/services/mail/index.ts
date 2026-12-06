import nodemailer, { Transporter } from "nodemailer";
import APP from "../../constants/app";
import config, { Config } from "../../config";
import Log from "../../utils/log";

export type Mail = { to: string; subject: string; text: string; html: string };
export type MailResult = { delivered: boolean; reason?: "demo" | "disabled" };

let transporter: Transporter | null = null;

const getTransporter = (mail: Config["mail"]): Transporter => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: mail.host,
      port: mail.port,
      secure: mail.port === 465,
      auth: mail.user ? { user: mail.user, pass: mail.pass } : undefined,
    });
  }
  return transporter;
};

/**
 * Sends an e-mail. In demo mode (APP_DEMO=1) or when MAIL_HOST is not set,
 * nothing is sent: the e-mail is only logged on the server.
 */
export const sendMail = async (
  mail: Mail,
  cfg: Pick<Config, "demo" | "mail"> = config
): Promise<MailResult> => {
  if (cfg.demo || !cfg.mail.host) {
    const reason = cfg.demo ? "demo" : "disabled";
    Log.warn(`e-mail not sent (${reason}) to ${mail.to}: ${mail.subject}`);
    // Without SMTP (local development) print the body so the flow can be tested.
    if (reason === "disabled") Log.info(mail.text);
    return { delivered: false, reason };
  }

  const info = await getTransporter(cfg.mail).sendMail({
    from: `"${APP.NAME}" <${cfg.mail.from}>`,
    ...mail,
  });
  Log.info(`e-mail sent: ${info.messageId}`);
  return { delivered: true };
};
