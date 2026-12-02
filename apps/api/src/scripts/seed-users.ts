import { INestApplicationContext, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { OrgStatus, Role } from '@trackit/types';
import { Types } from 'mongoose';
import { AppModule } from '../app.module';
import { AppConfigService } from '../config/app-config.service';
import { OrganizationsRepository } from '../modules/organizations/organization.repository';
import { SubscriptionsRepository } from '../modules/subscriptions/subscription.repository';
import { SubscriptionsService } from '../modules/subscriptions/subscription.service';
import { UsersRepository } from '../modules/users/user.repository';
import { UsersService } from '../modules/users/user.service';
import { WorkflowsRepository } from '../modules/workflows/workflow.repository';
import { WorkflowsService } from '../modules/workflows/workflow.service';

export const DEFAULT_SEED_CREDENTIALS = {
  SUPERADMIN: {
    email: 'superadmin@trackit.local',
    password: 'SuperSecretAdminPassword123!',
    name: 'Super Admin',
    role: Role.SUPERADMIN,
  },
  DEMO_ORG: {
    name: 'Demo Service Shop',
    slug: 'demo-shop',
  },
  ORG_ADMIN: {
    email: 'admin@trackit.local',
    password: 'OrgAdmin123!',
    name: 'Demo Org Admin',
    role: Role.ORG_ADMIN,
  },
  ORG_STAFF: {
    email: 'staff@trackit.local',
    password: 'OrgStaff123!',
    name: 'Demo Org Staff',
    role: Role.ORG_STAFF,
  },
} as const;

export interface SeedUserRecord {
  _id: Types.ObjectId;
  email: string;
  role: string;
}

export interface SeedOrgRecord {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  status: OrgStatus;
}

export interface SeedUsersDependencies {
  usersRepo: {
    findOne: (filter: Record<string, unknown>) => Promise<SeedUserRecord | null>;
    markEmailVerified: (userId: string) => Promise<unknown>;
  };
  usersService: {
    createUser: (dto: {
      email: string;
      name: string;
      password: string;
      role: Role | string;
      organizationId?: Types.ObjectId | string | null;
    }) => Promise<SeedUserRecord>;
  };
  orgsRepo: {
    findBySlug: (slug: string) => Promise<SeedOrgRecord | null>;
    create: (doc: {
      name: string;
      slug: string;
      status: OrgStatus;
    }) => Promise<SeedOrgRecord>;
  };
  subscriptionsRepo: {
    findByOrganizationId: (
      orgId: string | Types.ObjectId,
    ) => Promise<unknown | null>;
  };
  subscriptionsService: {
    createDefaultSubscription: (
      orgId: string | Types.ObjectId,
    ) => Promise<unknown>;
  };
  workflowsRepo: {
    findDefaultByOrg: (orgId: Types.ObjectId) => Promise<unknown | null>;
  };
  workflowsService: {
    seedDefaultWorkflowForOrg: (orgId: Types.ObjectId) => Promise<unknown>;
  };
  configService: {
    superadminEmail?: string;
    superadminPassword?: string;
  };
}

export interface SeedUsersResult {
  superadminEmail: string;
  superadminCreated: boolean;
  organizationSlug: string;
  organizationCreated: boolean;
  usersCreated: string[];
  usersSkipped: string[];
}

export async function executeSeedUsers(
  deps: SeedUsersDependencies,
  logger: Logger = new Logger('SeedUsers'),
): Promise<SeedUsersResult> {
  const usersCreated: string[] = [];
  const usersSkipped: string[] = [];

  // 1. Seed Superadmin
  const superadminEmail =
    deps.configService.superadminEmail || DEFAULT_SEED_CREDENTIALS.SUPERADMIN.email;
  const superadminPassword =
    deps.configService.superadminPassword ||
    DEFAULT_SEED_CREDENTIALS.SUPERADMIN.password;

  const existingSuperadmin = await deps.usersRepo.findOne({
    role: Role.SUPERADMIN,
  });

  let resolvedSuperadminEmail = superadminEmail;
  let superadminCreated = false;

  if (existingSuperadmin) {
    resolvedSuperadminEmail = existingSuperadmin.email;
    usersSkipped.push(existingSuperadmin.email);
    logger.log(
      `Superadmin already exists (${existingSuperadmin.email}). Skipping.`,
    );
  } else {
    const superadmin = await deps.usersService.createUser({
      email: superadminEmail,
      name: DEFAULT_SEED_CREDENTIALS.SUPERADMIN.name,
      password: superadminPassword,
      role: Role.SUPERADMIN,
      organizationId: null,
    });
    await deps.usersRepo.markEmailVerified(superadmin._id.toString());
    superadminCreated = true;
    usersCreated.push(superadmin.email);
    logger.log(`Created SUPERADMIN: ${superadmin.email}`);
  }

  // 2. Ensure Demo Organization exists and is ACTIVE with subscription + default workflow
  let org = await deps.orgsRepo.findBySlug(
    DEFAULT_SEED_CREDENTIALS.DEMO_ORG.slug,
  );
  let organizationCreated = false;

  if (!org) {
    org = await deps.orgsRepo.create({
      name: DEFAULT_SEED_CREDENTIALS.DEMO_ORG.name,
      slug: DEFAULT_SEED_CREDENTIALS.DEMO_ORG.slug,
      status: OrgStatus.ACTIVE,
    });
    organizationCreated = true;
    logger.log(`Created active organization: ${org.name} (${org.slug})`);
  } else {
    logger.log(
      `Organization already exists: ${org.name} (${org.slug}). Reusing.`,
    );
  }

  const existingSubscription =
    await deps.subscriptionsRepo.findByOrganizationId(org._id);
  if (!existingSubscription) {
    await deps.subscriptionsService.createDefaultSubscription(org._id);
    logger.log(`Created default FREE subscription for ${org.slug}`);
  }

  const existingWorkflow = await deps.workflowsRepo.findDefaultByOrg(org._id);
  if (!existingWorkflow) {
    await deps.workflowsService.seedDefaultWorkflowForOrg(org._id);
    logger.log(`Seeded default workflow for ${org.slug}`);
  }

  // 3. Seed Org Admin & Org Staff users
  const tenantSeedUsers = [
    DEFAULT_SEED_CREDENTIALS.ORG_ADMIN,
    DEFAULT_SEED_CREDENTIALS.ORG_STAFF,
  ];

  for (const seedUser of tenantSeedUsers) {
    const existing = await deps.usersRepo.findOne({
      email: seedUser.email.toLowerCase(),
    });

    if (existing) {
      usersSkipped.push(existing.email);
      logger.log(`User already exists (${existing.email}). Skipping.`);
      continue;
    }

    const created = await deps.usersService.createUser({
      email: seedUser.email,
      name: seedUser.name,
      password: seedUser.password,
      role: seedUser.role,
      organizationId: org._id,
    });
    await deps.usersRepo.markEmailVerified(created._id.toString());
    usersCreated.push(created.email);
    logger.log(`Created ${seedUser.role}: ${created.email}`);
  }

  logger.log(
    `User seeding complete. Created: ${usersCreated.length}, Skipped: ${usersSkipped.length}.`,
  );

  return {
    superadminEmail: resolvedSuperadminEmail,
    superadminCreated,
    organizationSlug: org.slug,
    organizationCreated,
    usersCreated,
    usersSkipped,
  };
}

export async function seedUsers(
  app: INestApplicationContext,
  logger: Logger = new Logger('SeedUsers'),
): Promise<SeedUsersResult> {
  const usersRepo = app.get(UsersRepository);
  const usersService = app.get(UsersService);
  const orgsRepo = app.get(OrganizationsRepository);
  const subscriptionsRepo = app.get(SubscriptionsRepository);
  const subscriptionsService = app.get(SubscriptionsService);
  const workflowsRepo = app.get(WorkflowsRepository);
  const workflowsService = app.get(WorkflowsService);
  const configService = app.get(AppConfigService);

  return executeSeedUsers(
    {
      usersRepo,
      usersService,
      orgsRepo,
      subscriptionsRepo,
      subscriptionsService,
      workflowsRepo,
      workflowsService,
      configService,
    },
    logger,
  );
}

async function bootstrap() {
  const logger = new Logger('SeedUsers');
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  try {
    await seedUsers(app, logger);
    await app.close();
  } catch (error) {
    logger.error('Failed to seed users:', error);
    await app.close();
    process.exit(1);
  }
}

if (process.env.NODE_ENV !== 'test' && require.main === module) {
  bootstrap();
}
