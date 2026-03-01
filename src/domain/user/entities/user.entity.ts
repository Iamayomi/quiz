import {
  AuthProvider,
  DepartmentType,
  Role,
  UserStatus,
  PROFILE_IMGS_COLLECTIONS_LIST,
  PROFILE_IMGS_NAME_LIST,
  DEFAULT_APPEARANCE,
  DEFAULT_NOTIFICATION,
  resolveLanguageOptions,
} from "@/common";
import {
  CreateUserInput,
  UserProps,
  UserResponse,
  UserSnapshotProps,
} from "../interfaces";

export class User {
  private constructor(private readonly props: UserProps) {}

  static create(
    props: Omit<UserProps, "id" | "created_at" | "updated_at" | "deleted_at">
  ): User {
    const now = new Date();
    return new User({
      ...props,
      deleted_at: null,
      created_at: now,
      updated_at: now,
    });
  }

  static createForSignup(input: CreateUserInput): User {
    const provider = input.provider ?? AuthProvider.EMAIL;
    const isEmailVerified =
      input.isEmailVerified ?? provider === AuthProvider.EMAIL;

    return User.create({
      email: input.email,
      full_name: input.fullName,
      username: input.username ?? null,
      phone: input.phone ?? null,
      roles: [Role.USER, Role.STUDENT],
      avatar_url: User.generateAvatarUrl(),
      password_hash: input.passwordHash ?? null,
      is_email_verified: isEmailVerified,
      status: UserStatus.PENDING_VERIFICATION,
      year_of_exams: input.yearOfExams ?? null,
      department: input.department ?? DepartmentType.SCIENCE,
      provider,
      provider_id: input.providerId ?? null,
      language: resolveLanguageOptions(input.language),
      appearance: DEFAULT_APPEARANCE,
      notification: DEFAULT_NOTIFICATION,
      is_subscribed: false,
      last_login_at: null,
    });
  }

  static fromPersistence(props: UserProps): User {
    return new User({ ...props });
  }

  private static generateAvatarUrl(): string {
    const collection =
      PROFILE_IMGS_COLLECTIONS_LIST[
        Math.floor(Math.random() * PROFILE_IMGS_COLLECTIONS_LIST.length)
      ];
    const name =
      PROFILE_IMGS_NAME_LIST[
        Math.floor(Math.random() * PROFILE_IMGS_NAME_LIST.length)
      ];
    return `https://api.dicebear.com/6.x/${collection}/svg?seed=${name}`;
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get email(): string {
    return this.props.email;
  }

  get fullName(): string {
    return this.props.full_name;
  }

  get username(): string | null | undefined {
    return this.props.username ?? null;
  }

  get phone(): string | null | undefined {
    return this.props.phone ?? null;
  }

  get roles() {
    return this.props.roles;
  }

  get avatarUrl(): string | null {
    return this.props.avatar_url ?? null;
  }

  get passwordHash(): string | null | undefined {
    return this.props.password_hash ?? null;
  }

  get isEmailVerified(): boolean {
    return this.props.is_email_verified;
  }

  get status() {
    return this.props.status;
  }

  get yearOfExams(): string | null | undefined {
    return this.props.year_of_exams ?? null;
  }

  get department() {
    return this.props.department ?? null;
  }

  get provider() {
    return this.props.provider;
  }

  get providerId(): string | null | undefined {
    return this.props.provider_id ?? null;
  }

  get language() {
    return this.props.language;
  }

  get appearance() {
    return this.props.appearance ?? null;
  }

  get notification() {
    return this.props.notification ?? null;
  }

  get isSubscribed(): boolean {
    return this.props.is_subscribed;
  }

  get lastLoginAt(): Date | null | undefined {
    return this.props.last_login_at ?? null;
  }

  get deletedAt(): Date | null | undefined {
    return this.props.deleted_at ?? null;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<UserProps>): User {
    return new User({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  snapshot(): UserSnapshotProps {
    return {
      id: this.props.id,
      email: this.props.email,
      full_name: this.props.full_name,
      username: this.props.username ?? null,
      phone: this.props.phone ?? null,
      roles: this.props.roles,
      avatar_url: this.props.avatar_url ?? null,
      password_hash: this.props.password_hash ?? null,
      is_email_verified: this.props.is_email_verified,
      status: this.props.status,
      year_of_exams: this.props.year_of_exams ?? null,
      department: this.props.department ?? null,
      provider: this.props.provider,
      provider_id: this.props.provider_id ?? null,
      language: this.props.language,
      appearance: this.props.appearance ?? null,
      notification: this.props.notification ?? null,
      is_subscribed: this.props.is_subscribed,
      last_login_at: this.props.last_login_at ?? null,
    };
  }

  toJSON(): UserResponse {
    const { password_hash: passwordHash, ...rest } = this.props;
    return { ...rest, password_hash: passwordHash } as UserResponse;
  }
}
