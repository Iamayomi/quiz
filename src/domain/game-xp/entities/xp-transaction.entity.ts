import { XpSourceType } from "@/common";
import {
  XpTransactionProps,
  XpTransactionSnapshotProps,
} from "../interfaces/xp-transaction.interface";

export class XpTransaction {
  private constructor(private readonly props: XpTransactionProps) {}

  static create(
    props: Omit<XpTransactionProps, "id" | "created_at">
  ): XpTransaction {
    const now = new Date();
    return new XpTransaction({
      ...props,
      created_at: now,
    });
  }

  static fromPersistence(props: XpTransactionProps): XpTransaction {
    return new XpTransaction({ ...props });
  }

  get id(): string | undefined {
    return this.props.id;
  }

  get userId(): string {
    return this.props.user_id;
  }

  get sourceType(): XpSourceType {
    return this.props.source_type;
  }

  get sourceId(): string {
    return this.props.source_id;
  }

  get xpAmount(): number {
    return this.props.xp_amount;
  }

  get createdAt(): Date | undefined {
    return this.props.created_at;
  }

  snapshot(): XpTransactionSnapshotProps {
    return {
      id: this.props.id,
      user_id: this.props.user_id,
      source_type: this.props.source_type,
      source_id: this.props.source_id,
      xp_amount: this.props.xp_amount,
    };
  }

  toJSON(): XpTransactionProps {
    return { ...this.props };
  }
}
