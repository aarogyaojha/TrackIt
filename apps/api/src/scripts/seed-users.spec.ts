import { Logger } from '@nestjs/common';
import { OrgStatus, Role } from '@trackit/types';
import { Types } from 'mongoose';
import {
  DEFAULT_SEED_CREDENTIALS,
  executeSeedUsers,
  SeedUsersDependencies,
} from './seed-users';

describe('seed-users script', () => {
  const silentLogger = {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  } as unknown as Logger;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  function createMockDeps(overrides: Partial<SeedUsersDependencies> = {}): SeedUsersDependencies {
    const orgId = new Types.ObjectId();

    return {
      usersRepo: {
        findOne: jest.fn().mockResolvedValue(null),
        markEmailVerified: jest.fn().mockResolvedValue(null),
      },
      usersService: {
        createUser: jest.fn().mockImplementation((dto) =>
          Promise.resolve({
            _id: new Types.ObjectId(),
            email: dto.email.toLowerCase(),
            role: dto.role,
          }),
        ),
      },
      orgsRepo: {
        findBySlug: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({
          _id: orgId,
          name: DEFAULT_SEED_CREDENTIALS.DEMO_ORG.name,
          slug: DEFAULT_SEED_CREDENTIALS.DEMO_ORG.slug,
          status: OrgStatus.ACTIVE,
        }),
      },
      subscriptionsRepo: {
        findByOrganizationId: jest.fn().mockResolvedValue(null),
      },
      subscriptionsService: {
        createDefaultSubscription: jest.fn().mockResolvedValue({}),
      },
      workflowsRepo: {
        findDefaultByOrg: jest.fn().mockResolvedValue(null),
      },
      workflowsService: {
        seedDefaultWorkflowForOrg: jest.fn().mockResolvedValue({}),
      },
      configService: {},
      ...overrides,
    };
  }

  it('seeds superadmin, active demo org, subscription, workflow, org admin, and org staff on a fresh database', async () => {
    const deps = createMockDeps();

    const result = await executeSeedUsers(deps, silentLogger);

    expect(result).toEqual({
      superadminEmail: DEFAULT_SEED_CREDENTIALS.SUPERADMIN.email,
      superadminCreated: true,
      organizationSlug: DEFAULT_SEED_CREDENTIALS.DEMO_ORG.slug,
      organizationCreated: true,
      usersCreated: [
        DEFAULT_SEED_CREDENTIALS.SUPERADMIN.email,
        DEFAULT_SEED_CREDENTIALS.ORG_ADMIN.email,
        DEFAULT_SEED_CREDENTIALS.ORG_STAFF.email,
      ],
      usersSkipped: [],
    });

    expect(deps.orgsRepo.create).toHaveBeenCalledWith({
      name: DEFAULT_SEED_CREDENTIALS.DEMO_ORG.name,
      slug: DEFAULT_SEED_CREDENTIALS.DEMO_ORG.slug,
      status: OrgStatus.ACTIVE,
    });
    expect(deps.subscriptionsService.createDefaultSubscription).toHaveBeenCalledTimes(1);
    expect(deps.workflowsService.seedDefaultWorkflowForOrg).toHaveBeenCalledTimes(1);
    expect(deps.usersService.createUser).toHaveBeenCalledTimes(3);
    expect(deps.usersRepo.markEmailVerified).toHaveBeenCalledTimes(3);

    expect(deps.usersService.createUser).toHaveBeenNthCalledWith(1, {
      email: DEFAULT_SEED_CREDENTIALS.SUPERADMIN.email,
      name: DEFAULT_SEED_CREDENTIALS.SUPERADMIN.name,
      password: DEFAULT_SEED_CREDENTIALS.SUPERADMIN.password,
      role: Role.SUPERADMIN,
      organizationId: null,
    });
    expect(deps.usersService.createUser).toHaveBeenNthCalledWith(2, {
      email: DEFAULT_SEED_CREDENTIALS.ORG_ADMIN.email,
      name: DEFAULT_SEED_CREDENTIALS.ORG_ADMIN.name,
      password: DEFAULT_SEED_CREDENTIALS.ORG_ADMIN.password,
      role: Role.ORG_ADMIN,
      organizationId: expect.any(Types.ObjectId),
    });
    expect(deps.usersService.createUser).toHaveBeenNthCalledWith(3, {
      email: DEFAULT_SEED_CREDENTIALS.ORG_STAFF.email,
      name: DEFAULT_SEED_CREDENTIALS.ORG_STAFF.name,
      password: DEFAULT_SEED_CREDENTIALS.ORG_STAFF.password,
      role: Role.ORG_STAFF,
      organizationId: expect.any(Types.ObjectId),
    });
  });

  it('uses configured SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD when defined', async () => {
    const deps = createMockDeps({
      configService: {
        superadminEmail: 'custom-root@trackit.io',
        superadminPassword: 'CustomRootPassword123!',
      },
    });

    const result = await executeSeedUsers(deps, silentLogger);

    expect(result.superadminEmail).toBe('custom-root@trackit.io');
    expect(deps.usersService.createUser).toHaveBeenNthCalledWith(1, {
      email: 'custom-root@trackit.io',
      name: DEFAULT_SEED_CREDENTIALS.SUPERADMIN.name,
      password: 'CustomRootPassword123!',
      role: Role.SUPERADMIN,
      organizationId: null,
    });
  });

  it('is idempotent when superadmin, demo org, subscription, workflow, and tenant users already exist', async () => {
    const existingOrgId = new Types.ObjectId();

    const deps = createMockDeps({
      usersRepo: {
        findOne: jest.fn().mockImplementation((filter) => {
          if (filter.role === Role.SUPERADMIN) {
            return Promise.resolve({
              _id: new Types.ObjectId(),
              email: 'existing-superadmin@trackit.local',
              role: Role.SUPERADMIN,
            });
          }
          if (filter.email === DEFAULT_SEED_CREDENTIALS.ORG_ADMIN.email) {
            return Promise.resolve({
              _id: new Types.ObjectId(),
              email: DEFAULT_SEED_CREDENTIALS.ORG_ADMIN.email,
              role: Role.ORG_ADMIN,
            });
          }
          if (filter.email === DEFAULT_SEED_CREDENTIALS.ORG_STAFF.email) {
            return Promise.resolve({
              _id: new Types.ObjectId(),
              email: DEFAULT_SEED_CREDENTIALS.ORG_STAFF.email,
              role: Role.ORG_STAFF,
            });
          }
          return Promise.resolve(null);
        }),
        markEmailVerified: jest.fn(),
      },
      orgsRepo: {
        findBySlug: jest.fn().mockResolvedValue({
          _id: existingOrgId,
          name: DEFAULT_SEED_CREDENTIALS.DEMO_ORG.name,
          slug: DEFAULT_SEED_CREDENTIALS.DEMO_ORG.slug,
          status: OrgStatus.ACTIVE,
        }),
        create: jest.fn(),
      },
      subscriptionsRepo: {
        findByOrganizationId: jest.fn().mockResolvedValue({ _id: new Types.ObjectId() }),
      },
      workflowsRepo: {
        findDefaultByOrg: jest.fn().mockResolvedValue({ _id: new Types.ObjectId() }),
      },
    });

    const result = await executeSeedUsers(deps, silentLogger);

    expect(result).toEqual({
      superadminEmail: 'existing-superadmin@trackit.local',
      superadminCreated: false,
      organizationSlug: DEFAULT_SEED_CREDENTIALS.DEMO_ORG.slug,
      organizationCreated: false,
      usersCreated: [],
      usersSkipped: [
        'existing-superadmin@trackit.local',
        DEFAULT_SEED_CREDENTIALS.ORG_ADMIN.email,
        DEFAULT_SEED_CREDENTIALS.ORG_STAFF.email,
      ],
    });

    expect(deps.orgsRepo.create).not.toHaveBeenCalled();
    expect(deps.subscriptionsService.createDefaultSubscription).not.toHaveBeenCalled();
    expect(deps.workflowsService.seedDefaultWorkflowForOrg).not.toHaveBeenCalled();
    expect(deps.usersService.createUser).not.toHaveBeenCalled();
    expect(deps.usersRepo.markEmailVerified).not.toHaveBeenCalled();
  });
});
