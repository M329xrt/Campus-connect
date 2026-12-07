
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  Prisma,
  RegistrationStatus,
  Role,
} from '@prisma/client';

import { AuthenticatedUser } from '../common/decorators/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';
import { isEventInPast } from '../events/event-time';

const MAX_TRANSACTION_RETRIES = 3;

@Injectable()
export class RegistrationsService {
  constructor(private readonly prisma: PrismaService) {}

  // Register a student for an event
  async register(eventId: string, user: AuthenticatedUser) {
    if (user.role !== Role.STUDENT) {
      throw new BadRequestException(
        'Only students can register for events.',
      );
    }

    for (
      let attempt = 1;
      attempt <= MAX_TRANSACTION_RETRIES;
      attempt++
    ) {
      try {
        return await this.prisma.$transaction(
          async (tx) => {
            // Find the event
            const event = await tx.event.findUnique({
              where: { id: eventId },
            });

            if (!event) {
              throw new NotFoundException('Event not found.');
            }

            // Prevent registration for past events
            if (isEventInPast(event.date, event.startTime)) {
              throw new BadRequestException(
                'You cannot register for an event that has already started.',
              );
            }

            // Check existing registration
            const existing = await tx.registration.findUnique({
              where: {
                userId_eventId: {
                  userId: user.id,
                  eventId,
                },
              },
            });

            if (
              existing?.status === RegistrationStatus.REGISTERED
            ) {
              throw new ConflictException(
                'You are already registered for this event.',
              );
            }

            // Count active registrations
            const registeredCount = await tx.registration.count({
              where: {
                eventId,
                status: RegistrationStatus.REGISTERED,
              },
            });

            // Enforce event capacity
            if (registeredCount >= event.capacity) {
              throw new ConflictException(
                'This event has reached its registration capacity.',
              );
            }

            // Reactivate a cancelled registration
            if (existing) {
              await tx.registration.update({
                where: { id: existing.id },
                data: {
                  status: RegistrationStatus.REGISTERED,
                  registeredAt: new Date(),
                },
              });
            } else {
              // Create a new registration
              await tx.registration.create({
                data: {
                  userId: user.id,
                  eventId,
                  status: RegistrationStatus.REGISTERED,
                },
              });
            }

            const newCount = registeredCount + 1;

            return {
              message: 'Registration successful.',
              eventId,
              registrationStatus: RegistrationStatus.REGISTERED,
              registeredCount: newCount,
              availableSpaces: Math.max(
                0,
                event.capacity - newCount,
              ),
            };
          },
          {
            maxWait: 10000,
            timeout: 20000,
            isolationLevel:
              Prisma.TransactionIsolationLevel.Serializable,
          },
        );
      } catch (error) {
        const code = (
          error as Prisma.PrismaClientKnownRequestError
        )?.code;

        // Retry serialization conflicts
        if (code === 'P2034' && attempt < MAX_TRANSACTION_RETRIES) {
          continue;
        }

        if (code === 'P2034') {
          throw new ConflictException(
            'Registration could not be completed due to high demand. Please try again.',
          );
        }

        if (code === 'P2002') {
          throw new ConflictException(
            'You are already registered for this event.',
          );
        }

        throw error;
      }
    }

    throw new ConflictException(
      'Registration could not be completed. Please try again.',
    );
  }

  // Cancel a student's registration
  async cancel(eventId: string, user: AuthenticatedUser) {
    if (user.role !== Role.STUDENT) {
      throw new BadRequestException(
        'Only students can cancel event registrations.',
      );
    }

    const registration = await this.prisma.registration.findUnique({
      where: {
        userId_eventId: {
          userId: user.id,
          eventId,
        },
      },
      include: {
        event: true,
      },
    });

    if (!registration) {
      throw new NotFoundException('Registration not found.');
    }

    if (registration.status === RegistrationStatus.CANCELLED) {
      throw new ConflictException(
        'This registration has already been cancelled.',
      );
    }

    await this.prisma.registration.update({
      where: { id: registration.id },
      data: {
        status: RegistrationStatus.CANCELLED,
      },
    });

    const registeredCount = await this.prisma.registration.count({
      where: {
        eventId,
        status: RegistrationStatus.REGISTERED,
      },
    });

    return {
      message: 'Registration cancelled successfully.',
      eventId,
      registrationStatus: RegistrationStatus.CANCELLED,
      registeredCount,
      availableSpaces: Math.max(
        0,
        registration.event.capacity - registeredCount,
      ),
    };
  }

  // Get the current student's registrations
  async findMine(user: AuthenticatedUser) {
    const registrations = await this.prisma.registration.findMany({
      where: {
        userId: user.id,
        status: RegistrationStatus.REGISTERED,
      },
      orderBy: {
        registeredAt: 'desc',
      },
      include: {
        event: {
          include: {
            organizer: {
              select: {
                id: true,
                name: true,
              },
            },
            _count: {
              select: {
                registrations: {
                  where: {
                    status: RegistrationStatus.REGISTERED,
                  },
                },
              },
            },
          },
        },
      },
    });

    return registrations.map((registration) => {
      const { _count, ...event } = registration.event;

      const registeredCount = _count.registrations;

      return {
        id: registration.id,
        status: registration.status,
        registeredAt: registration.registeredAt,
        event: {
          ...event,
          registeredCount,
          availableSpaces: Math.max(
            0,
            event.capacity - registeredCount,
          ),
        },
      };
    });
  }

  // Get registrations for an organizer's event or an admin
  async findForEvent(
    eventId: string,
    user: AuthenticatedUser,
  ) {
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw new NotFoundException('Event not found.');
    }

    if (
      user.role !== Role.ADMIN &&
      event.organizerId !== user.id
    ) {
      throw new ForbiddenException(
        'You can only view registrations for your own events.',
      );
    }

    return this.prisma.registration.findMany({
      where: {
        eventId,
        status: RegistrationStatus.REGISTERED,
      },
      orderBy: {
        registeredAt: 'desc',
      },
      select: {
        id: true,
        status: true,
        registeredAt: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }
}
