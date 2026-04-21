export const COL = {
  contributions: "fund_contributions",
  paymentRequests: "fund_payment_requests",
  notices: "fund_notices",
  reminders: "fund_reminders",
  config: "fund_config",
  passwordResetChallenges: "fund_password_reset_challenges",
} as const;

export type ContributionDoc = {
  userId: string;
  amount: number;
  note?: string;
  source: "manual" | "bkash_approval";
  paymentRequestId?: string;
  createdAt: Date;
  recordedBy?: string;
};

export type PaymentRequestDoc = {
  userId: string;
  amount: number;
  bkashNumber?: string;
  transactionRef?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: Date;
  respondedAt?: Date;
  adminNote?: string;
};

export type NoticeDoc = {
  message: string;
  createdAt: Date;
  createdBy: string;
};

export type ReminderDoc = {
  userId: string;
  message: string;
  createdAt: Date;
  createdBy: string;
};

export type FundConfigDoc = {
  _id: "config";
  monthlyContributionPerMember: number;
  targetCowAmount: number;
  nextPurchaseDate: string | null;
};
