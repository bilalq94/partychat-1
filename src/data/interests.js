// The catalogue of interests groups can be built around. Each has an emoji so
// the UI stays lively without needing image assets.

export const INTERESTS = [
  { id: 'music', label: 'Live Music', emoji: '🎧' },
  { id: 'boardgames', label: 'Board Games', emoji: '🎲' },
  { id: 'foodies', label: 'Foodies', emoji: '🍜' },
  { id: 'hiking', label: 'Hiking & Outdoors', emoji: '🥾' },
  { id: 'gaming', label: 'Video Games', emoji: '🎮' },
  { id: 'coffee', label: 'Coffee & Chill', emoji: '☕' },
  { id: 'art', label: 'Art & Crafts', emoji: '🎨' },
  { id: 'books', label: 'Book Club', emoji: '📚' },
  { id: 'fitness', label: 'Fitness', emoji: '🏋️' },
  { id: 'photography', label: 'Photography', emoji: '📷' },
  { id: 'dance', label: 'Dance', emoji: '💃' },
  { id: 'tech', label: 'Tech & Startups', emoji: '💻' },
  { id: 'movies', label: 'Movie Nights', emoji: '🎬' },
  { id: 'pets', label: 'Pet Lovers', emoji: '🐾' },
  { id: 'cooking', label: 'Cooking', emoji: '🍳' },
  { id: 'volunteering', label: 'Volunteering', emoji: '🤝' },
];

const byId = INTERESTS.reduce((acc, it) => {
  acc[it.id] = it;
  return acc;
}, {});

export function getInterest(id) {
  return byId[id];
}

export function interestLabel(id) {
  return byId[id] ? `${byId[id].emoji} ${byId[id].label}` : id;
}

export function interestEmoji(id) {
  return byId[id] ? byId[id].emoji : '✨';
}
