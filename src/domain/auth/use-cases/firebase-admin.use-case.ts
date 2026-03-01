import { Injectable, ForbiddenException, Inject } from "@nestjs/common";
import * as admin from "firebase-admin";
import {
  UserStatus,
  AuthProvider,
  DepartmentType,
  Role,
  DEFAULT_LANGUAGE,
} from "@/common";
import { UserRepository } from "@/infrastructure";
import { FIREBASE_ADMIN } from "@/config";
import { User } from "@/domain/user/entities";

/**
 * Firebase Admin Service
 * Handles Firebase initialization, ID token verification,
 * Google login, and backend user creation
 */

@Injectable()
export class FirebaseAdminUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    @Inject(FIREBASE_ADMIN) private readonly firebaseAdmin: typeof admin
  ) { }

  getAuth(): admin.auth.Auth {
    return this.firebaseAdmin.auth();
  }

  async verifyIdToken(idToken: string): Promise<admin.auth.DecodedIdToken> {
    return this.getAuth().verifyIdToken(idToken);
  }

  /**
   * OAuth handler (Google / Apple) auto-signup
   */
  async oauthLogin(idToken: string, provider: AuthProvider) {
    const decoded = await this.verifyIdToken(idToken);

    const { email, name, picture, firebase } = decoded;

    const firebaseProvider = firebase?.sign_in_provider;

    if (!email) {
      throw new ForbiddenException("Google account has no email");
    }
    const expectedProvider =
      provider === AuthProvider.GOOGLE ? "google.com" : "apple.com";

    if (firebaseProvider !== expectedProvider) {
      throw new ForbiddenException("Invalid OAuth provider");
    }

    const user = await this.userRepository.findByEmail(email);

    // User exists
    if (user) {
      if (user.provider !== provider) {
        throw new ForbiddenException(
          "This account was not registered using Google. Log in with email/password instead."
        );
      }
      return user;
    }

    // User does not exist → auto-create in backend
    const userEntity = User.create({
      email,
      full_name: name ?? `${provider} User`,
      username: email.split("@")[0],
      phone: null,
      roles: [Role.USER],
      avatar_url: picture?.replace("s96-c", "s384-c") ?? null,
      password_hash: null,
      is_email_verified: true,
      status: UserStatus.ACTIVE,
      year_of_exams: null,
      department: DepartmentType.SCIENCE,
      provider,
      provider_id: decoded.uid,
      language: DEFAULT_LANGUAGE,
      appearance: null,
      is_subscribed: false,
      last_login_at: null,
    });

    return await this.userRepository.createEntity(userEntity);
  }

  async getUserByEmail(email: string): Promise<admin.auth.UserRecord> {
    return this.getAuth().getUserByEmail(email);
  }

  async createUser(
    email: string,
    password: string
  ): Promise<admin.auth.UserRecord> {
    return this.getAuth().createUser({ email, password });
  }
}
