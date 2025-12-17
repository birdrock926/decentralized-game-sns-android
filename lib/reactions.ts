export type ReactionType = 'like' | 'love' | 'funny' | 'insightful' | 'wow';

export const reactions: Array<{
  type: ReactionType;
  label: string;
  emoji: string;
  colorClass: string;
}> = [
  { type: 'like', label: 'いいね', emoji: '👍', colorClass: 'text-primary-400' },
  { type: 'love', label: '大好き', emoji: '❤️', colorClass: 'text-rose-400' },
  { type: 'funny', label: 'おもしろい', emoji: '😂', colorClass: 'text-amber-400' },
  { type: 'insightful', label: '参考になった', emoji: '💡', colorClass: 'text-emerald-400' },
  { type: 'wow', label: 'すごい', emoji: '🤯', colorClass: 'text-indigo-400' },
];

export const reactionTypes = reactions.map((r) => r.type);

export function isValidReactionType(type: string | null | undefined): type is ReactionType {
  return !!type && reactionTypes.includes(type as ReactionType);
}
