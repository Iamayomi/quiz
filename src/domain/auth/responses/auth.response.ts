import type { UserResponse } from "@/domain/user/interfaces";

export class AuthResponses {
  // Register Response Templates
  static registerSuccess(data: {
    user: UserResponse;
    verification_reference: string;
    request?: any;
  }) {
    return {
      user: data.user,
      email_verification_required: true,
      verification_reference: data.verification_reference,
    };
  }

  static registerError() {
    return {
      user: undefined,
      email_verification_required: false,
      verification_reference: "",
    };
  }
}
