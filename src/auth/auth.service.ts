import { ForbiddenException, Injectable } from "@nestjs/common";
import { User, Bookmark } from "generated/prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { AuthDto } from "./dto";
import * as argon from 'argon2'
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import { JwtService } from "@nestjs/jwt";
import * as dotenv from 'dotenv';
dotenv.config();

@Injectable({})
export class AuthService {
	constructor(private prisma: PrismaService, private jwt: JwtService) {}
	async signup(dto: AuthDto) {
		const hash = await argon.hash(dto.password);

		try {
			const user = await this.prisma.user.create({
				data: {
					email: dto.email,
					hashPassword: hash
				}
			});
	
			return this.signToken(user.id, user.email);

		} catch(err) {
				if(err instanceof PrismaClientKnownRequestError) {
					if(err.code === 'P2002') {
						throw new ForbiddenException("Credentials already exists");
					}
				}
				throw err;
			}
	}

	async signin(dto: AuthDto) {
		const user = await this.prisma.user.findUnique({
			where: {
				email: dto.email
			},
		});

		if(!user) {
			throw new ForbiddenException("Credentials Invalid");
		}

		const pwdMatches = await argon.verify(user.hashPassword, dto.password);
		if(!pwdMatches) {
			throw new ForbiddenException("Credentials Invalid");
		}

		return this.signToken(user.id, user.email);
	}

	async signToken(userId: number, email: string): Promise<{access_token: string}> {
		const payload = {
			sub: userId,
			email
		}

		const token = await this.jwt.signAsync(payload, {
			expiresIn: '15m',
			secret: process.env.JWT_SECRET
		})

		return {
			access_token: token
		}
	}
}