export interface DailyMetricSeed {
  date: string;
  activeUsers: number;
  xpDistributed: number;
  badgesAwarded: number;
  engagementRate: number;
}

export const DAILY_METRIC_SEEDS: DailyMetricSeed[] = [
  {
    date: "2026-02-07",
    activeUsers: 120,
    xpDistributed: 5400,
    badgesAwarded: 12,
    engagementRate: 62.5,
  },
  {
    date: "2026-02-08",
    activeUsers: 135,
    xpDistributed: 6200,
    badgesAwarded: 15,
    engagementRate: 65.2,
  },
  {
    date: "2026-02-09",
    activeUsers: 140,
    xpDistributed: 6800,
    badgesAwarded: 18,
    engagementRate: 67.1,
  },
];
