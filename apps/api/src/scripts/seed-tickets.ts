import { INestApplicationContext, Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PaymentStatus, StatusCategory } from '@trackit/types';
import { Types } from 'mongoose';
import { AppModule } from '../app.module';
import { OrganizationsRepository } from '../modules/organizations/organization.repository';
import { TicketsRepository } from '../modules/tickets/ticket.repository';
import { WorkflowsRepository } from '../modules/workflows/workflow.repository';
import { DEFAULT_SEED_CREDENTIALS } from './seed-users';

const DEMO_TICKET_COUNT = 100;
const DEMO_CODE_PREFIX = 'DEMO-TK';
const DEMO_CUSTOMERS = [
  'Aarav Sharma', 'Maya Gurung', 'Sanjay Thapa', 'Nisha Rai',
  'Rohan Karki', 'Sita Shrestha', 'Prakash Lama', 'Anisha Joshi',
  'Bikash Tamang', 'Kritika Adhikari',
];
const DEMO_ITEMS = [
  'Mountain bike brake and gear tune-up',
  'Winter jacket zipper repair',
  'Smartphone screen replacement',
  'Leather boots cleaning and sole repair',
  'Acoustic guitar setup',
  'Watch battery and strap replacement',
  'Laptop keyboard repair',
  'Wool sweater alterations',
  'Scooter servicing',
  'Travel bag handle replacement',
];

const DEMO_WORKFLOW_DEFINITIONS = [
  {
    name: 'Demo: Bike Repair',
    description: 'A sample repair workflow with inspection, parts, repair, and pickup stages.',
    statuses: [
      { key: 'bike_checked_in', name: 'Bike Checked In', customerLabel: 'Bike received', customerDescription: 'The bike has been checked in for service.', category: StatusCategory.INITIAL, color: 'secondary', order: 0 },
      { key: 'bike_inspection', name: 'Inspection', customerLabel: 'Inspection', customerDescription: 'A mechanic is inspecting the bike and noting required work.', category: StatusCategory.IN_PROGRESS, color: 'default', order: 1 },
      { key: 'waiting_for_parts', name: 'Waiting for Parts', customerLabel: 'Waiting for parts', customerDescription: 'Required replacement parts are being sourced.', category: StatusCategory.IN_PROGRESS, color: 'warning', order: 2 },
      { key: 'bike_repair', name: 'Repair in Progress', customerLabel: 'Repair in progress', customerDescription: 'The service team is completing the approved repairs.', category: StatusCategory.IN_PROGRESS, color: 'default', order: 3 },
      { key: 'bike_ready', name: 'Ready for Pickup', customerLabel: 'Ready for pickup', customerDescription: 'The bike is serviced and ready to collect.', category: StatusCategory.READY, color: 'warning', order: 4 },
      { key: 'bike_collected', name: 'Collected', customerLabel: 'Collected', customerDescription: 'The bike has been returned to its owner.', category: StatusCategory.COMPLETED, color: 'success', order: 5 },
      { key: 'bike_cancelled', name: 'Cancelled', customerLabel: 'Service cancelled', customerDescription: 'This bike service request was cancelled.', category: StatusCategory.CANCELLED, color: 'outline', order: 6 },
    ],
  },
  {
    name: 'Demo: Tailoring',
    description: 'A sample garment workflow with measurements, alterations, fitting, and collection.',
    statuses: [
      { key: 'garment_received', name: 'Garment Received', customerLabel: 'Garment received', customerDescription: 'The garment has been checked in at the shop.', category: StatusCategory.INITIAL, color: 'secondary', order: 0 },
      { key: 'measurements_taken', name: 'Measurements Taken', customerLabel: 'Measurements taken', customerDescription: 'Measurements and requested alterations are recorded.', category: StatusCategory.IN_PROGRESS, color: 'default', order: 1 },
      { key: 'alterations_started', name: 'Alterations Started', customerLabel: 'Alterations in progress', customerDescription: 'The tailor is working on the requested changes.', category: StatusCategory.IN_PROGRESS, color: 'default', order: 2 },
      { key: 'fitting', name: 'Fitting', customerLabel: 'Fitting', customerDescription: 'The garment is ready for a fitting and any final adjustments.', category: StatusCategory.IN_PROGRESS, color: 'warning', order: 3 },
      { key: 'garment_ready', name: 'Ready for Collection', customerLabel: 'Ready for collection', customerDescription: 'The garment is ready to be collected.', category: StatusCategory.READY, color: 'warning', order: 4 },
      { key: 'garment_collected', name: 'Collected', customerLabel: 'Collected', customerDescription: 'The garment has been returned to its owner.', category: StatusCategory.COMPLETED, color: 'success', order: 5 },
      { key: 'tailoring_cancelled', name: 'Cancelled', customerLabel: 'Service cancelled', customerDescription: 'This tailoring request was cancelled.', category: StatusCategory.CANCELLED, color: 'outline', order: 6 },
    ],
  },
] as const;

async function getOrCreateDemoWorkflow(
  organizationId: Types.ObjectId,
  definition: (typeof DEMO_WORKFLOW_DEFINITIONS)[number],
  workflowsRepository: WorkflowsRepository,
) {
  const existing = await workflowsRepository.findByOrgAndName(
    organizationId,
    definition.name,
  );
  if (existing) return existing;

  return workflowsRepository.create({
    organizationId,
    name: definition.name,
    description: definition.description,
    isDefault: false,
    isActive: true,
    statuses: definition.statuses.map((status) => ({ ...status })),
  });
}

export async function seedTickets(
  app: INestApplicationContext,
  logger: Logger = new Logger('SeedTickets'),
): Promise<number> {
  const organizationsRepository = app.get(OrganizationsRepository);
  const workflowsRepository = app.get(WorkflowsRepository);
  const ticketsRepository = app.get(TicketsRepository);
  const organization = await organizationsRepository.findBySlug(
    DEFAULT_SEED_CREDENTIALS.DEMO_ORG.slug,
  );

  if (!organization) {
    throw new Error('Demo organization is missing. Run "npm run seed:users --workspace=api" first.');
  }

  const defaultWorkflow = await workflowsRepository.findDefaultByOrg(organization._id);
  if (!defaultWorkflow || defaultWorkflow.statuses.length === 0) {
    throw new Error('Demo organization has no active default workflow. Run the workflow seed first.');
  }

  const [bikeWorkflow, tailoringWorkflow] = await Promise.all(
    DEMO_WORKFLOW_DEFINITIONS.map((definition) =>
      getOrCreateDemoWorkflow(organization._id, definition, workflowsRepository),
    ),
  );

  let createdCount = 0;
  let reassignedCount = 0;
  const now = Date.now();
  const paymentOptions = [PaymentStatus.UNPAID, PaymentStatus.PARTIAL, PaymentStatus.PAID];

  for (let index = 1; index <= DEMO_TICKET_COUNT; index += 1) {
    const code = `${DEMO_CODE_PREFIX}-${String(index).padStart(4, '0')}`;
    const ticketWorkflow = index <= 40
      ? bikeWorkflow
      : index <= 80
        ? tailoringWorkflow
        : defaultWorkflow;
    const statuses = [...ticketWorkflow.statuses].sort((a, b) => a.order - b.order);
    const statusIndex = (index - 1) % statuses.length;
    const currentStatus = statuses[statusIndex];
    const createdAt = new Date(now - index * 6 * 60 * 60 * 1000);
    const statusHistory = statuses.slice(0, statusIndex + 1).map((status, historyIndex) => ({
      status: status.key,
      changedAt: new Date(createdAt.getTime() + historyIndex * 60 * 60 * 1000),
    }));
    const existingTicket = await ticketsRepository.findByOrgAndCode(organization._id, code);

    if (existingTicket) {
      await ticketsRepository.updateById(existingTicket._id.toString(), {
        workflowId: ticketWorkflow._id,
        status: currentStatus.key,
        statusCategory: currentStatus.category,
        statusHistory,
      });
      reassignedCount += 1;
      continue;
    }

    const price = 500 + ((index * 375) % 9500);
    const paymentStatus = paymentOptions[(index - 1) % paymentOptions.length];
    const paidAmount = paymentStatus === PaymentStatus.PAID
      ? price
      : paymentStatus === PaymentStatus.PARTIAL
        ? Math.round(price / 2)
        : 0;
    await ticketsRepository.create({
      organizationId: organization._id,
      workflowId: ticketWorkflow._id,
      code,
      customerName: DEMO_CUSTOMERS[(index - 1) % DEMO_CUSTOMERS.length],
      customerPhone: `+977-980000${String(index).padStart(4, '0')}`,
      itemDescription: `${DEMO_ITEMS[(index - 1) % DEMO_ITEMS.length]} (Demo ${String(index).padStart(3, '0')})`,
      status: currentStatus.key,
      statusCategory: currentStatus.category as StatusCategory,
      statusHistory,
      price,
      paidAmount,
      paymentStatus,
      paymentUpdatedAt: paymentStatus === PaymentStatus.UNPAID ? undefined : createdAt,
      createdAt,
      updatedAt: createdAt,
    });
    createdCount += 1;
  }

  logger.log(`Ensured ${DEMO_TICKET_COUNT} demo tickets for ${organization.slug}: created ${createdCount}, assigned ${reassignedCount} existing tickets. Allocation: 40 ${bikeWorkflow.name}, 40 ${tailoringWorkflow.name}, 20 ${defaultWorkflow.name}.`);
  return createdCount;
}

async function bootstrap() {
  const logger = new Logger('SeedTickets');
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  try {
    await seedTickets(app, logger);
  } catch (error) {
    logger.error('Failed to seed demo tickets:', error);
    process.exitCode = 1;
  } finally {
    await app.close();
  }
}

if (require.main === module) void bootstrap();
