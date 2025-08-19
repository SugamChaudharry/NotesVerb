import { ApiErrorType, AuthTokens, JwtTokenType } from "@shared/types";
import JWT, { SignOptions } from 'jsonwebtoken'
import { StringValue } from "ms";
import prisma from "./database";
import { ApiError } from "@shared/utils";
import bcrypt from "bcryptjs";

export class AuthService {
  private readonly accessTokenExpiry: string;
  private readonly accessTokenSecret: string;
  private readonly refreshTokenExpiry: string;
  private readonly refreshTokenSecret: string;

  private readonly bcryptRound: number;


  constructor() {
    this.accessTokenSecret = process.env.ACCESS_TOKEN_SECRET!;
    this.accessTokenExpiry = process.env.ACCESS_TOKEN_EXPIRY || '15m';
    this.refreshTokenSecret = process.env.REFRESH_TOKEN_SECRET!;
    this.refreshTokenExpiry = process.env.REFRESH_TOKEN_EXPIRY || '10d';

    this.bcryptRound = parseInt(process.env.BCRYPTROUND || '10', 10)


    if (!this.accessTokenSecret && !this.refreshTokenSecret) {
      throw new Error("token secret not found")
    }
  }

  async register(email: string, password: string): Promise<AuthTokens> { // check if user already exists

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw ApiError("User already exists", 409);
    }

    // hash the password
    const hashedPassword = await bcrypt.hash(password, this.bcryptRound);

    // create the user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
      },
    });


    // generate tokens
    return this.generateAccessAndRefreshToken(user.id, user.email);
  }

  async login(email: string, password: string): Promise<AuthTokens> {
    // find the user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw ApiError("Invalid email or password", 401);
    }

    // verify the password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw ApiError("Invalid email or password", 401);
    }

    // generate tokens
    return this.generateAccessAndRefreshToken(user.id, user.email);
  }

  async logout(refreshToken: string): Promise<void> {
    // delete the refresh token from the database
    await prisma.refreshToken.deleteMany({
      where: { token: refreshToken },
    });
  }

  async validateToken(token: string): Promise<JwtTokenType> {
    try {
      const decoded = JWT.verify(token, this.accessTokenSecret) as JwtTokenType;

      // Check if the user exists
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
      });

      if (!user) {
        throw ApiError("User not found", 404);
      }

      return decoded;
    } catch (error) {
      if (error instanceof JWT.JsonWebTokenError) {
        throw ApiError("Invalid token", 401);
      }
      throw ApiError("Token validation failed", 500, error);
    }
  }

  async generateAccessAndRefreshToken(userId: string, email: string): Promise<AuthTokens> {
    try {
      const payload = { userId, email };

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true
        }
      })

      if (!user) {
        throw ApiError('user not found', 404)
      }

      const accessTokenOptions: SignOptions = {
        expiresIn: this.accessTokenExpiry as StringValue,
      }

      const refreshTokenOptions: SignOptions = {
        expiresIn: this.refreshTokenExpiry as StringValue,
      }


      const accessToken = JWT.sign(payload, this.accessTokenSecret, accessTokenOptions) as string;
      const refreshToken = JWT.sign(payload, this.refreshTokenSecret, refreshTokenOptions) as string;


      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7)

      const abc = await prisma.refreshToken.create({
        data: {
          userId,
          expiresAt,
          token: refreshToken,
        }
      })
      return {
        refreshToken,
        accessToken,
      }
    } catch (error) {
      if (error instanceof ApiErrorType) {
        throw error
      }
      throw ApiError(error)
    }
  }

  async refreshToken(refreshToken: string): Promise<AuthTokens> {

    try {
      const decoded = JWT.verify(refreshToken, this.refreshTokenSecret) as JwtTokenType

      const storedToken = await prisma.refreshToken.findUnique({
        where: { token: refreshToken },
        include: { user: true }
      })

      if (!storedToken || storedToken.expiresAt < new Date()) {
        throw ApiError("Invalid or expired refresh token", 401);
      }

      const tokens = await this.generateAccessAndRefreshToken(storedToken.userId, storedToken.user.email);

      await prisma.refreshToken.delete({
        where: { id: storedToken.id }
      })
      return tokens;

    } catch (error) {
      if (error instanceof ApiErrorType) {
        throw error;
      }
      throw ApiError("Invalid refresh token", 401, error)
    }
  }

  async getUserById(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw ApiError("User not found", 404);
    }

    return user;
  }

  async deleteUser(userId: string): Promise<void> {
    await prisma.user.delete({
      where: { id: userId },
    });
  }
}

