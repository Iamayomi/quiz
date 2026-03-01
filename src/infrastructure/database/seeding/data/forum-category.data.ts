export interface ForumCategorySeed {
  name: string;
  description?: string;
  slug?: string;
}

export const FORUM_CATEGORY_SEEDS: ForumCategorySeed[] = [
  {
    name: "General Discussion",
    description: "Open discussions across all topics.",
    slug: "general-discussion",
  },
  {
    name: "Mathematics",
    description: "Subject forum for mathematics topics.",
    slug: "mathematics",
  },
  {
    name: "Physics",
    description: "Subject forum for physics topics.",
    slug: "physics",
  },
  {
    name: "Exam Tips & Tricks",
    description: "Share strategies for exam success.",
    slug: "exam-tips-tricks",
  },
  {
    name: "Motivation",
    description: "Encouragement, goals, and progress updates.",
    slug: "motivation",
  },
  {
    name: "Pro Members",
    description: "Exclusive discussions for pro members.",
    slug: "pro-members",
  },
];
