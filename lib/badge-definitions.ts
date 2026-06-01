export interface BadgeDefinition {
  code: string;
  name: string;
  description?: string;
  icon?: string;
  themeColor?: string;
  category?: string;
  sortOrder?: number;
}

export const defaultBadges: BadgeDefinition[] = [
  {
    code: 'early-adopter',
    name: 'Early Adopter',
    description: 'サービス初期から参加しているユーザー',
    icon: '🚀',
    themeColor: '#7c3aed',
    sortOrder: 1,
    category: 'system',
  },
  {
    code: 'top-reviewer',
    name: 'Top Reviewer',
    description: '高評価のレビューを多数投稿したユーザー',
    icon: '⭐',
    themeColor: '#fbbf24',
    sortOrder: 2,
    category: 'engagement',
  },
  {
    code: 'community-helper',
    name: 'Community Helper',
    description: 'コミュニティへの貢献が認められたユーザー',
    icon: '🤝',
    themeColor: '#10b981',
    sortOrder: 3,
    category: 'community',
  },
  {
    code: 'bug-hunter',
    name: 'Bug Hunter',
    description: 'バグ報告に協力してくれたユーザー',
    icon: '🔍',
    themeColor: '#60a5fa',
    sortOrder: 4,
    category: 'quality',
  },
  {
    code: 'supporter',
    name: 'Supporter',
    description: '運営をサポートしてくれたユーザー',
    icon: '❤️',
    themeColor: '#f43f5e',
    sortOrder: 5,
    category: 'support',
  },
];
