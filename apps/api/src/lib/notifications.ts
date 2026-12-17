import admin from 'firebase-admin';
import nodemailer from 'nodemailer';
import { prisma } from './prisma.js';
import { logger } from '../config/logger.js';

let firebaseInitialized = false;

function getFirebaseMessaging() {
  if (
    !firebaseInitialized &&
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    if (admin.apps.length === 0) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
      });
    }
    firebaseInitialized = true;
  }
  return admin.apps.length > 0 ? admin.messaging() : null;
}

const mailTransporter =
  process.env.SMTP_HOST && process.env.SMTP_USER
    ? nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      })
    : null;

export async function dispatchNotification(params: {
  companyId: string;
  userIds: string[];
  title: string;
  body: string;
  category: string;
  sendPush?: boolean;
  sendEmail?: boolean;
}) {
  if (params.userIds.length === 0) return { inAppCount: 0, pushSent: 0 };

  await prisma.notification.createMany({
    data: params.userIds.map((userId) => ({
      companyId: params.companyId,
      userId,
      title: params.title,
      body: params.body,
      category: params.category,
    })),
  });

  let pushSent = 0;
  if (params.sendPush) {
    const messaging = getFirebaseMessaging();
    if (messaging) {
      const sessions = await prisma.session.findMany({
        where: {
          userId: { in: params.userIds },
          revokedAt: null,
          fcmToken: { not: null },
        },
        select: { fcmToken: true },
      });
      const tokens = Array.from(
        new Set(sessions.map((s) => s.fcmToken).filter((t): t is string => Boolean(t))),
      );
      if (tokens.length > 0) {
        const res = await messaging.sendEachForMulticast({
          tokens,
          notification: { title: params.title, body: params.body },
        });
        pushSent = res.successCount;
      }
    } else {
      logger.debug({ count: params.userIds.length }, 'Firebase FCM not configured; skipped push');
    }
  }

  if (params.sendEmail && mailTransporter) {
    const users = await prisma.user.findMany({
      where: { id: { in: params.userIds }, isActive: true },
      select: { email: true },
    });
    const emails = users.map((u) => u.email).filter(Boolean);
    if (emails.length > 0) {
      await mailTransporter.sendMail({
        from: process.env.SMTP_FROM ?? 'noreply@japali.com',
        bcc: emails,
        subject: params.title,
        text: params.body,
      });
    }
  }

  return { inAppCount: params.userIds.length, pushSent };
}
