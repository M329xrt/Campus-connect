import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient, RegistrationStatus, Role } from '@prisma/client';
import { randomUUID } from 'crypto';

interface MockUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: Date;
}

interface MockEvent {
  id: string;
  title: string;
  description: string;
  category: string;
  venue: string;
  date: Date;
  startTime: string;
  endTime: string;
  capacity: number;
  organizerId: string;
  createdAt: Date;
}

interface MockRegistration {
  id: string;
  userId: string;
  eventId: string;
  status: RegistrationStatus;
  registeredAt: Date;
}

function pickFields<T extends Record<string, any>>(
  obj: T,
  select?: Record<string, any>,
): any {
  if (!select) return { ...obj };
  const result: Record<string, any> = {};
  for (const [key, val] of Object.entries(select)) {
    if (val === true && key in obj) {
      result[key] = obj[key];
    }
  }
  return result;
}

function createInMemoryPrismaDelegates() {
  const users = new Map<string, MockUser>();
  const events = new Map<string, MockEvent>();
  const registrations = new Map<string, MockRegistration>();

  const defaultOrganizerId = '11111111-1111-4111-8111-111111111111';
  users.set(defaultOrganizerId, {
    id: defaultOrganizerId,
    name: 'Campus Events Office',
    email: 'events.office@campusconnect.edu',
    passwordHash: '$2a$12$mockplaceholderhashnotforlogin000000000000000000000',
    role: Role.ORGANIZER,
    createdAt: new Date('2026-11-01T09:00:00.000Z'),
  });

  const seedEvents: MockEvent[] = [
    {
      id: '22222222-2222-4222-8222-222222222201',
      title: 'Robotics & Autonomous Systems Symposium',
      description:
        'Join faculty researchers and student robotics teams for live autonomous rover demonstrations, embedded systems workshops, and Q&A sessions on real-world perception pipelines.',
      category: 'Technology',
      venue: 'Engineering Innovation Pavilion, Hall A',
      date: new Date('2027-02-18T00:00:00.000Z'),
      startTime: '10:00',
      endTime: '13:00',
      capacity: 60,
      organizerId: defaultOrganizerId,
      createdAt: new Date('2026-11-15T10:00:00.000Z'),
    },
    {
      id: '22222222-2222-4222-8222-222222222202',
      title: 'Evening Acoustic Showcase & Print Exhibition',
      description:
        'An intimate campus evening featuring live acoustic sets from student ensembles alongside an exhibition of contemporary student printmaking and botanical illustration.',
      category: 'Arts & Culture',
      venue: 'Timber Atrium Auditorium',
      date: new Date('2027-02-24T00:00:00.000Z'),
      startTime: '18:30',
      endTime: '21:00',
      capacity: 85,
      organizerId: defaultOrganizerId,
      createdAt: new Date('2026-11-16T11:00:00.000Z'),
    },
    {
      id: '22222222-2222-4222-8222-222222222203',
      title: 'Spring Career & Research Pathways Lecture',
      description:
        'Industry mentors and graduate advisors discuss fellowship applications, technical interview preparation, and interdisciplinary research internships for undergraduates.',
      category: 'Career & Academic',
      venue: 'Main Tiered Lecture Theatre',
      date: new Date('2027-03-04T00:00:00.000Z'),
      startTime: '14:00',
      endTime: '16:30',
      capacity: 120,
      organizerId: defaultOrganizerId,
      createdAt: new Date('2026-11-18T09:30:00.000Z'),
    },
    {
      id: '22222222-2222-4222-8222-222222222204',
      title: 'Sustainable Urban Architecture Studio',
      description:
        'Hands-on architectural modeling session exploring passive solar campus buildings, rainwater courtyard systems, and low-carbon timber construction.',
      category: 'Sustainability',
      venue: 'Architecture North Studio, Room 302',
      date: new Date('2027-03-11T00:00:00.000Z'),
      startTime: '09:30',
      endTime: '12:30',
      capacity: 32,
      organizerId: defaultOrganizerId,
      createdAt: new Date('2026-11-20T14:00:00.000Z'),
    },
    {
      id: '22222222-2222-4222-8222-222222222205',
      title: 'Campus Welcome & Student Societies Fair',
      description:
        'Meet leaders from over 40 student-run academic, cultural, and volunteer societies across the main courtyard lawn with refreshments and sign-ups.',
      category: 'Community',
      venue: 'Central Courtyard & Limestone Pavilion',
      date: new Date('2027-03-19T00:00:00.000Z'),
      startTime: '11:00',
      endTime: '15:00',
      capacity: 200,
      organizerId: defaultOrganizerId,
      createdAt: new Date('2026-11-22T08:00:00.000Z'),
    },
  ];

  for (const ev of seedEvents) {
    events.set(ev.id, ev);
  }

  const countActiveRegistrations = (eventId: string): number => {
    let count = 0;
    for (const reg of registrations.values()) {
      if (reg.eventId === eventId && reg.status === RegistrationStatus.REGISTERED) {
        count++;
      }
    }
    return count;
  };

  const hydrateEvent = (event: MockEvent, include?: any) => {
    const out: any = { ...event };
    if (include?.organizer) {
      const org = users.get(event.organizerId);
      const organizerObj = org
        ? { id: org.id, name: org.name, email: org.email, role: org.role, createdAt: org.createdAt }
        : { id: event.organizerId, name: 'Organizer' };
      out.organizer = include.organizer.select
        ? pickFields(organizerObj, include.organizer.select)
        : organizerObj;
    }
    if (include?._count?.select?.registrations) {
      out._count = { registrations: countActiveRegistrations(event.id) };
    }
    return out;
  };

  const user = {
    findUnique: async (args: { where: { id?: string; email?: string }; select?: any }) => {
      let found: MockUser | undefined;
      if (args.where.id) {
        found = users.get(args.where.id);
      } else if (args.where.email) {
        for (const u of users.values()) {
          if (u.email === args.where.email) {
            found = u;
            break;
          }
        }
      }
      if (!found) return null;
      return pickFields(found, args.select);
    },
    findMany: async (args?: { select?: any; orderBy?: any }) => {
      const list = Array.from(users.values()).sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
      return list.map((u) => pickFields(u, args?.select));
    },
    create: async (args: { data: Omit<MockUser, 'id' | 'createdAt'> & { role?: Role }; select?: any }) => {
      const created: MockUser = {
        id: randomUUID(),
        name: args.data.name,
        email: args.data.email,
        passwordHash: args.data.passwordHash,
        role: args.data.role ?? Role.STUDENT,
        createdAt: new Date(),
      };
      users.set(created.id, created);
      return pickFields(created, args.select);
    },
  };

  const event = {
    findMany: async (args?: { where?: any; orderBy?: any; include?: any }) => {
      let list = Array.from(events.values());
      const where = args?.where;
      if (where?.category?.equals) {
        const cat = String(where.category.equals).toLowerCase();
        list = list.filter((e) => e.category.toLowerCase() === cat);
      }
      if (where?.OR && Array.isArray(where.OR)) {
        const term = String(
          where.OR[0]?.title?.contains ??
            where.OR[0]?.description?.contains ??
            where.OR[0]?.venue?.contains ??
            '',
        ).toLowerCase();
        if (term) {
          list = list.filter(
            (e) =>
              e.title.toLowerCase().includes(term) ||
              e.description.toLowerCase().includes(term) ||
              e.venue.toLowerCase().includes(term),
          );
        }
      }
      if (args?.orderBy?.createdAt === 'desc') {
        list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      } else {
        list.sort((a, b) => {
          const diff = a.date.getTime() - b.date.getTime();
          return diff !== 0 ? diff : a.startTime.localeCompare(b.startTime);
        });
      }
      return list.map((e) => hydrateEvent(e, args?.include));
    },
    findUnique: async (args: { where: { id: string }; include?: any }) => {
      const found = events.get(args.where.id);
      if (!found) return null;
      return hydrateEvent(found, args.include);
    },
    create: async (args: { data: Omit<MockEvent, 'id' | 'createdAt'>; include?: any }) => {
      const created: MockEvent = {
        id: randomUUID(),
        ...args.data,
        date: new Date(args.data.date),
        createdAt: new Date(),
      };
      events.set(created.id, created);
      return hydrateEvent(created, args.include);
    },
    update: async (args: { where: { id: string }; data: Partial<MockEvent>; include?: any }) => {
      const existing = events.get(args.where.id);
      if (!existing) throw new Error('Event not found.');
      const updated: MockEvent = {
        ...existing,
        ...args.data,
        date: args.data.date ? new Date(args.data.date) : existing.date,
      };
      events.set(updated.id, updated);
      return hydrateEvent(updated, args.include);
    },
    delete: async (args: { where: { id: string } }) => {
      const existing = events.get(args.where.id);
      events.delete(args.where.id);
      for (const [regId, reg] of registrations.entries()) {
        if (reg.eventId === args.where.id) {
          registrations.delete(regId);
        }
      }
      return existing ?? null;
    },
  };

  const registration = {
    findUnique: async (args: {
      where: { id?: string; userId_eventId?: { userId: string; eventId: string } };
      include?: any;
    }) => {
      let found: MockRegistration | undefined;
      if (args.where.id) {
        found = registrations.get(args.where.id);
      } else if (args.where.userId_eventId) {
        const { userId, eventId } = args.where.userId_eventId;
        for (const r of registrations.values()) {
          if (r.userId === userId && r.eventId === eventId) {
            found = r;
            break;
          }
        }
      }
      if (!found) return null;
      const out: any = { ...found };
      if (args.include?.event) {
        const ev = events.get(found.eventId);
        out.event = ev
          ? hydrateEvent(ev, typeof args.include.event === 'object' ? args.include.event.include : undefined)
          : null;
      }
      return out;
    },
    count: async (args?: { where?: { eventId?: string; status?: RegistrationStatus } }) => {
      let total = 0;
      for (const r of registrations.values()) {
        if (args?.where?.eventId && r.eventId !== args.where.eventId) continue;
        if (args?.where?.status && r.status !== args.where.status) continue;
        total++;
      }
      return total;
    },
    create: async (args: { data: { userId: string; eventId: string; status?: RegistrationStatus } }) => {
      const created: MockRegistration = {
        id: randomUUID(),
        userId: args.data.userId,
        eventId: args.data.eventId,
        status: args.data.status ?? RegistrationStatus.REGISTERED,
        registeredAt: new Date(),
      };
      registrations.set(created.id, created);
      return { ...created };
    },
    update: async (args: {
      where: { id: string };
      data: Partial<Pick<MockRegistration, 'status' | 'registeredAt'>>;
    }) => {
      const existing = registrations.get(args.where.id);
      if (!existing) throw new Error('Registration not found.');
      const updated: MockRegistration = { ...existing, ...args.data };
      registrations.set(updated.id, updated);
      return { ...updated };
    },
    findMany: async (args?: { where?: any; orderBy?: any; include?: any; select?: any }) => {
      let list = Array.from(registrations.values());
      if (args?.where?.userId) {
        list = list.filter((r) => r.userId === args.where.userId);
      }
      if (args?.where?.eventId) {
        list = list.filter((r) => r.eventId === args.where.eventId);
      }
      if (args?.where?.status) {
        list = list.filter((r) => r.status === args.where.status);
      }
      list.sort((a, b) => b.registeredAt.getTime() - a.registeredAt.getTime());

      return list.map((r) => {
        const base: any = args?.select ? pickFields(r, args.select) : { ...r };
        if (args?.include?.event) {
          const ev = events.get(r.eventId);
          base.event = ev ? hydrateEvent(ev, args.include.event.include) : null;
        }
        if (args?.select?.user) {
          const u = users.get(r.userId);
          base.user = u
            ? pickFields(u, args.select.user.select)
            : { id: r.userId, name: 'Student', email: '' };
        }
        return base;
      });
    },
  };

  return { user, event, registration };
}

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private usingMock = false;

  constructor() {
    super(
      process.env.DATABASE_URL
        ? undefined
        : {
            datasources: {
              db: {
                url: 'postgresql://postgres:postgres@127.0.0.1:5432/campusconnect',
              },
            },
          },
    );
  }

  async onModuleInit() {
    if (!process.env.DATABASE_URL) {
      this.enableMock('DATABASE_URL not set');
      return;
    }

    try {
      await this.$connect();
    } catch {
      this.enableMock('PostgreSQL connection failed');
    }
  }

  async onModuleDestroy() {
    if (!this.usingMock) {
      await this.$disconnect().catch(() => undefined);
    }
  }

  private enableMock(reason: string) {
    if (this.usingMock) return;
    this.usingMock = true;
    console.warn(`[AI Studio] Database not connected (${reason}) — using in-memory mock`);
    const delegates = createInMemoryPrismaDelegates();
    Object.defineProperty(this, 'user', { value: delegates.user, configurable: true });
    Object.defineProperty(this, 'event', { value: delegates.event, configurable: true });
    Object.defineProperty(this, 'registration', {
      value: delegates.registration,
      configurable: true,
    });
    Object.defineProperty(this, '$transaction', {
      value: async <T>(fn: (tx: this) => Promise<T>) => fn(this),
      configurable: true,
    });
  }
}
