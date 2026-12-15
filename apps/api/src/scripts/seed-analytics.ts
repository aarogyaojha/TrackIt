import { INestApplicationContext, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { getConnectionToken } from '@nestjs/mongoose';
import { PaymentStatus, StatusCategory } from '@trackit/types';
import { Connection, Types } from 'mongoose';
import { AppModule } from '../app.module';
import { AppConfigService } from '../config/app-config.service';
import { OrganizationsRepository } from '../modules/organizations/organization.repository';
import { TicketsRepository } from '../modules/tickets/ticket.repository';
import { UsersRepository } from '../modules/users/user.repository';
import { WorkflowsRepository } from '../modules/workflows/workflow.repository';
import { DEFAULT_SEED_CREDENTIALS } from './seed-users';

export const ANALYTICS_SEED_CODE_PREFIX = 'DEMO-ANL-';
export const ANALYTICS_SEED_ALLOWLIST_ENV = 'ANALYTICS_SEED_DB_ALLOWLIST';
const DEMO_ORG_SLUG = DEFAULT_SEED_CREDENTIALS.DEMO_ORG.slug;
const SEED_TICKET_COUNT = 90;
const MS_PER_HOUR = 3_600_000;
const MS_PER_DAY = 86_400_000;

export interface ParsedSeedAnalyticsArgs {
  confirm: boolean;
  dryRun: boolean;
  cleanup: boolean;
}

export function parseSeedAnalyticsArgs(argv: string[]): ParsedSeedAnalyticsArgs {
  return {
    confirm: argv.includes('--confirm'),
    dryRun: argv.includes('--dry-run'),
    cleanup: argv.includes('--cleanup'),
  };
}

export function extractTargetInfo(uri: string): {
  maskedHost: string;
  dbName: string;
} {
  try {
    const parsed = new URL(uri);
    const dbName = parsed.pathname.replace(/^\//, '').split('?')[0] || '';
    const maskedHost = `${parsed.protocol}//${parsed.username ? '***@' : ''}${parsed.host}`;
    return { maskedHost, dbName };
  } catch {
    return { maskedHost: '<unparseable-uri>', dbName: '' };
  }
}

export function assertAnalyticsSeedSafety(params: {
  args: ParsedSeedAnalyticsArgs;
  dbName: string;
  allowlistRaw: string | undefined;
  orgSlug: string;
}): void {
  const allowlist = (params.allowlistRaw ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (allowlist.length === 0) {
    throw new Error(
      `Refusing to run: ${ANALYTICS_SEED_ALLOWLIST_ENV} env var is missing or empty.`,
    );
  }

  if (!params.dbName || !allowlist.includes(params.dbName)) {
    throw new Error(
      `Refusing to run: target database "${params.dbName || '(empty)'}" is not in ${ANALYTICS_SEED_ALLOWLIST_ENV} (${allowlist.join(', ')}).`,
    );
  }

  if (params.orgSlug !== DEMO_ORG_SLUG) {
    throw new Error(
      `Refusing to run: organization slug "${params.orgSlug}" is not "${DEMO_ORG_SLUG}".`,
    );
  }

  if (!params.args.dryRun && !params.args.confirm) {
    throw new Error(
      'Refusing to write: pass --confirm to execute, or --dry-run to preview.',
    );
  }
}

export async function runAnalyticsSeed(
  app: INestApplicationContext,
  args: ParsedSeedAnalyticsArgs,
  allowlistRaw: string | undefined,
  logger: Logger = new Logger('SeedAnalytics'),
): Promise<{ created: number; skipped: number; deleted: number }> {
  const configService = app.get(AppConfigService);
  const connection = app.get<Connection>(getConnectionToken());
  const { maskedHost } = extractTargetInfo(configService.mongodbUri);
  const dbName =
    connection.db?.databaseName ||
    extractTargetInfo(configService.mongodbUri).dbName;

  logger.log(`Target host: ${maskedHost} | Database: ${dbName}`);

  const organizationsRepository = app.get(OrganizationsRepository);
  const organization = await organizationsRepository.findBySlug(DEMO_ORG_SLUG);
  if (!organization) {
    throw new Error(
      `Demo organization "${DEMO_ORG_SLUG}" is missing. Run "npm run seed:users --workspace=api" first.`,
    );
  }

  assertAnalyticsSeedSafety({
    args,
    dbName,
    allowlistRaw,
    orgSlug: organization.slug,
  });

  const ticketsRepository = app.get(TicketsRepository);

  if (args.cleanup) {
    const existingDemoTickets = await ticketsRepository.find({
      organizationId: organization._id,
      code: { $regex: `^${ANALYTICS_SEED_CODE_PREFIX}` },
    });

    if (args.dryRun) {
      logger.log(
        `[DRY RUN] Would delete ${existingDemoTickets.length} analytics seed tickets (${ANALYTICS_SEED_CODE_PREFIX}*) in org "${organization.slug}".`,
      );
      return { created: 0, skipped: 0, deleted: existingDemoTickets.length };
    }

    let deleted = 0;
    for (const ticket of existingDemoTickets) {
      await ticketsRepository.deleteById(ticket._id.toString());
      deleted += 1;
    }
    logger.log(
      `Deleted ${deleted} analytics seed tickets (${ANALYTICS_SEED_CODE_PREFIX}*) in org "${organization.slug}".`,
    );
    return { created: 0, skipped: 0, deleted };
  }

  const workflowsRepository = app.get(WorkflowsRepository);
  const usersRepository = app.get(UsersRepository);

  const defaultWorkflow = await workflowsRepository.findDefaultByOrg(
    organization._id,
  );
  if (!defaultWorkflow || defaultWorkflow.statuses.length < 2) {
    throw new Error(
      'Demo organization has no active default workflow with sufficient statuses.',
    );
  }

  const [adminUser, staffUser] = await Promise.all([
    usersRepository.findOne({ email: DEFAULT_SEED_CREDENTIALS.ORG_ADMIN.email }),
    usersRepository.findOne({ email: DEFAULT_SEED_CREDENTIALS.ORG_STAFF.email }),
  ]);
  const demoUsers: Types.ObjectId[] = [
    adminUser?._id,
    staffUser?._id,
  ].filter((id): id is Types.ObjectId => Boolean(id));

  const sortedStatuses = [...defaultWorkflow.statuses].sort(
    (a, b) => a.order - b.order,
  );
  const completedStatus = sortedStatuses.find(
    (s) => s.category === StatusCategory.COMPLETED,
  );
  const cancelledStatus = sortedStatuses.find(
    (s) => s.category === StatusCategory.CANCELLED,
  );
  const activeStatuses = sortedStatuses.filter(
    (s) =>
      s.category !== StatusCategory.COMPLETED &&
      s.category !== StatusCategory.CANCELLED,
  );

  if (!completedStatus || activeStatuses.length === 0) {
    throw new Error(
      'Default workflow must contain active and COMPLETED statuses.',
    );
  }

  const now = Date.now();
  let created = 0;
  let skipped = 0;

  for (let i = 1; i <= SEED_TICKET_COUNT; i += 1) {
    const code = `${ANALYTICS_SEED_CODE_PREFIX}${String(i).padStart(4, '0')}`;
    const existing = await ticketsRepository.findByOrgAndCode(
      organization._id,
      code,
    );
    if (existing) {
      skipped += 1;
      continue;
    }

    const daysAgo = (i - 1) % 90;
    const createdAt = new Date(
      now - daysAgo * MS_PER_DAY - ((i * 3) % 12) * MS_PER_HOUR,
    );
    const actor = demoUsers.length > 0 ? demoUsers[i % demoUsers.length] : undefined;

    // ~55% completed, ~10% cancelled, ~35% active
    const mod = i % 10;
    const isCompleted = mod <= 4 || mod === 5;
    const isCancelled = mod === 6 && Boolean(cancelledStatus);

    let finalStatus = activeStatuses[i % activeStatuses.length];
    if (isCompleted) {
      finalStatus = completedStatus;
    } else if (isCancelled && cancelledStatus) {
      finalStatus = cancelledStatus;
    }

    const statusHistory: Array<{
      status: string;
      changedAt: Date;
      changedBy?: Types.ObjectId;
    }> = [
      {
        status: sortedStatuses[0].key,
        changedAt: createdAt,
        ...(actor ? { changedBy: actor } : {}),
      },
    ];

    if (finalStatus.key !== sortedStatuses[0].key) {
      const transitionDelayDays = isCompleted ? (i % 5) + 1 : 1;
      const changedAt = new Date(
        Math.min(
          now - MS_PER_HOUR,
          createdAt.getTime() + transitionDelayDays * MS_PER_DAY,
        ),
      );
      statusHistory.push({
        status: finalStatus.key,
        changedAt,
        ...(actor ? { changedBy: actor } : {}),
      });
    }

    const price = 600 + ((i * 250) % 5400);
    const paymentHistory: Array<{
      amountDelta: number;
      paidAmountAfter: number;
      priceAtTime?: number;
      paymentStatus: PaymentStatus;
      recordedAt: Date;
      recordedBy?: Types.ObjectId;
    }> = [];

    let paidAmount = 0;
    let paymentStatus = PaymentStatus.UNPAID;

    if (i % 3 === 0) {
      // Full payment in one or two installments
      const firstPart = Math.round(price * 0.4);
      const secondPart = price - firstPart;
      const firstAt = new Date(
        Math.min(now - 2 * MS_PER_HOUR, createdAt.getTime() + 4 * MS_PER_HOUR),
      );
      const secondAt = new Date(
        Math.min(now - MS_PER_HOUR, firstAt.getTime() + MS_PER_DAY),
      );
      paymentHistory.push({
        amountDelta: firstPart,
        paidAmountAfter: firstPart,
        priceAtTime: price,
        paymentStatus: PaymentStatus.PARTIAL,
        recordedAt: firstAt,
        ...(demoUsers[0] ? { recordedBy: demoUsers[0] } : {}),
      });
      paymentHistory.push({
        amountDelta: secondPart,
        paidAmountAfter: price,
        priceAtTime: price,
        paymentStatus: PaymentStatus.PAID,
        recordedAt: secondAt,
        ...(demoUsers[1] ?? demoUsers[0]
          ? { recordedBy: demoUsers[1] ?? demoUsers[0] }
          : {}),
      });
      paidAmount = price;
      paymentStatus = PaymentStatus.PAID;
    } else if (i % 3 === 1) {
      // Partial payment
      const part = Math.round(price * 0.5);
      const paidAt = new Date(
        Math.min(now - MS_PER_HOUR, createdAt.getTime() + 6 * MS_PER_HOUR),
      );
      paymentHistory.push({
        amountDelta: part,
        paidAmountAfter: part,
        priceAtTime: price,
        paymentStatus: PaymentStatus.PARTIAL,
        recordedAt: paidAt,
        ...(actor ? { recordedBy: actor } : {}),
      });
      paidAmount = part;
      paymentStatus = PaymentStatus.PARTIAL;
    }

    if (args.dryRun) {
      created += 1;
      continue;
    }

    await ticketsRepository.create({
      organizationId: organization._id,
      workflowId: defaultWorkflow._id,
      code,
      customerName: `Demo Analytics Customer ${i}`,
      customerPhone: `+977-981100${String(i).padStart(4, '0')}`,
      itemDescription: `Analytics Demo Item #${i}`,
      status: finalStatus.key,
      statusCategory: finalStatus.category,
      statusHistory,
      ...(actor ? { createdBy: actor } : {}),
      price,
      paidAmount,
      paymentStatus,
      ...(paymentHistory.length > 0
        ? {
            paymentUpdatedAt:
              paymentHistory[paymentHistory.length - 1].recordedAt,
            paymentUpdatedBy:
              paymentHistory[paymentHistory.length - 1].recordedBy,
          }
        : {}),
      paymentHistory,
      createdAt,
      updatedAt: statusHistory[statusHistory.length - 1].changedAt,
    });
    created += 1;
  }

  const prefix = args.dryRun ? '[DRY RUN] Would create' : 'Created';
  logger.log(
    `${prefix} ${created} analytics demo tickets, skipped ${skipped} existing (${ANALYTICS_SEED_CODE_PREFIX}*) for org "${organization.slug}".`,
  );

  return { created, skipped, deleted: 0 };
}

async function bootstrap() {
  const logger = new Logger('SeedAnalytics');
  const args = parseSeedAnalyticsArgs(process.argv.slice(2));
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  try {
    await runAnalyticsSeed(
      app,
      args,
      process.env[ANALYTICS_SEED_ALLOWLIST_ENV],
      logger,
    );
  } catch (error) {
    logger.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  } finally {
    await app.close();
  }
}

if (require.main === module) {
  void bootstrap();
}
