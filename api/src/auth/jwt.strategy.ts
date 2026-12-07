import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Role } from '@prisma/client';
import { ExtractJwt, Strategy } from 'passport-jwt';
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
 constructor(config: ConfigService) {
  const configured = config.get<string>('JWT_SECRET');
  if (configured && configured.length < 32) {
   throw new Error('JWT_SECRET must contain at least 32 characters.');
  }
  const secret = configured || 'campusconnect-local-dev-secret-at-least-32-chars';
  super({ jwtFromRequest:ExtractJwt.fromAuthHeaderAsBearerToken(), ignoreExpiration:false, secretOrKey:secret });
 }
 async validate(payload: {sub:string;email:string;role:Role}) { return { id:payload.sub, email:payload.email, role:payload.role }; }
}
