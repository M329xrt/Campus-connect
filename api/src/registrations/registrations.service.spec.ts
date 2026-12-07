import { ConflictException } from '@nestjs/common';
import { RegistrationStatus, Role } from '@prisma/client';
import { RegistrationsService } from './registrations.service';

describe('RegistrationsService capacity rules', () => {
  const student = { id: 'student-1', email: 'student@example.com', role: Role.STUDENT };
  let prisma: any;
  let tx: any;
  let service: RegistrationsService;

  beforeEach(() => {
    tx = {
      event: { findUnique: jest.fn().mockResolvedValue({ id: 'event-1', date: new Date('2099-05-10T00:00:00.000Z'), startTime: '10:00', capacity: 1 }) },
      registration: {
        findUnique: jest.fn().mockResolvedValue(null),
        count: jest.fn().mockResolvedValue(0),
        create: jest.fn().mockResolvedValue({ id: 'registration-1' }),
        update: jest.fn(),
      },
    };
    prisma = { $transaction: jest.fn().mockImplementation((callback: any) => callback(tx)) };
    service = new RegistrationsService(prisma);
  });

  it('registers a student and returns updated availability', async () => {
    await expect(service.register('event-1', student)).resolves.toMatchObject({
      registrationStatus: RegistrationStatus.REGISTERED,
      registeredCount: 1,
      availableSpaces: 0,
    });
    expect(tx.registration.create).toHaveBeenCalled();
  });

  it('rejects registration when capacity is full', async () => {
    tx.registration.count.mockResolvedValue(1);
    await expect(service.register('event-1', student)).rejects.toBeInstanceOf(ConflictException);
    expect(tx.registration.create).not.toHaveBeenCalled();
  });

  it('rejects an existing active registration', async () => {
    tx.registration.findUnique.mockResolvedValue({ status: RegistrationStatus.REGISTERED });
    await expect(service.register('event-1', student)).rejects.toBeInstanceOf(ConflictException);
  });
});
