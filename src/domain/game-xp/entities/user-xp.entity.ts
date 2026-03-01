import {
  UserXpProps,
  UserXpSnapshotProps,
} from "../interfaces/user-xp.interface";

export class UserXp {
  private constructor(private readonly props: UserXpProps) { }

  static create(
    props: Omit<UserXpProps, "id" | "created_at" | "updated_at">
  ): UserXp {
    const now = new Date();
    return new UserXp({
      ...props,
      total_xp: props.total_xp ?? 0,
      level: props.level ?? 1,
      created_at: now,
      updated_at: now,
    });
  }

  static fromPersistence(props: UserXpProps): UserXp {
    return new UserXp({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get totalXp(): number {
    return this.props.total_xp;
  }

  get level(): number {
    return this.props.level;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  get updatedAt(): Date | undefined {
    return this.props.updated_at;
  }

  update(patch: Partial<UserXpProps>): UserXp {
    return new UserXp({
      ...this.props,
      ...patch,
      updated_at: new Date(),
    });
  }

  snapshot(): UserXpSnapshotProps {
    return {
      id: this.props.id,
      user_id: this.props.user_id,
      total_xp: this.props.total_xp,
      level: this.props.level,
    };
  }

  addXp(amount: number): UserXp {
    const nextTotal = this.props.total_xp + amount;
    const nextLevel = Math.floor(nextTotal / 100) + 1; // Assuming LEVEL_XP = 100 constant inside entity or imported

    return this.update({
      total_xp: nextTotal,
      level: nextLevel,
    });
  }

  toJSON(): UserXpProps {
    return { ...this.props };
  }
}
