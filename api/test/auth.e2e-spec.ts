import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import * as request from 'supertest';
describe('Authentication (e2e)',()=>{
 let app:INestApplication; const email=`e2e-${Date.now()}@campusconnect.test`; let token:string;
 beforeAll(async()=>{const mod=await Test.createTestingModule({imports:[AppModule]}).compile();app=mod.createNestApplication();app.useGlobalPipes(new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,transform:true}));await app.init();});
 afterAll(async()=>{await app?.close();});
 it('registers a student without exposing the password hash',async()=>{const res=await request(app.getHttpServer()).post('/auth/register').send({name:'E2E Student',email,password:'StrongPass123'}).expect(201);expect(res.body.accessToken).toBeDefined();expect(res.body.user.role).toBe('STUDENT');expect(res.body.user.passwordHash).toBeUndefined();token=res.body.accessToken;});
 it('returns the authenticated profile',async()=>{await request(app.getHttpServer()).get('/auth/profile').set('Authorization',`Bearer ${token}`).expect(200).expect(r=>{expect(r.body.email).toBe(email);expect(r.body.passwordHash).toBeUndefined();});});
 it('rejects public ADMIN role assignment',async()=>{await request(app.getHttpServer()).post('/auth/register').send({name:'Bad Admin',email:`bad-${Date.now()}@test.local`,password:'StrongPass123',role:'ADMIN'}).expect(400);});
});
