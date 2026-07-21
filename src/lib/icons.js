import {
  UtensilsCrossed, Soup, Salad, Pizza, Cookie, Fish, Beef, Sandwich, Coffee, IceCreamCone,
  Wheat, Egg, Cherry, Apple, Carrot, ChefHat,
  BookOpen, BookMarked, Book, Library, ScrollText, Feather, Rocket, Ghost, Swords, HeartHandshake,
  Sparkles, Compass, Skull, Wand2, Landmark,
  Dumbbell, PersonStanding, Bike, Timer, Flame, Waves, Mountain, Footprints,
} from 'lucide-react'

export const RECIPE_ICONS = [
  'UtensilsCrossed', 'Soup', 'Salad', 'Pizza', 'Cookie', 'Fish', 'Beef', 'Sandwich',
  'Coffee', 'IceCreamCone', 'Wheat', 'Egg', 'Cherry', 'Apple', 'Carrot', 'ChefHat',
]

export const BOOK_ICONS = [
  'BookOpen', 'BookMarked', 'Book', 'Library', 'ScrollText', 'Feather', 'Rocket', 'Ghost',
  'Swords', 'HeartHandshake', 'Sparkles', 'Compass', 'Skull', 'Wand2', 'Landmark',
]

export const WORKOUT_ICONS = [
  'Dumbbell', 'PersonStanding', 'Bike', 'Timer', 'Flame', 'Waves', 'Mountain', 'Footprints',
]

const REGISTRY = {
  UtensilsCrossed, Soup, Salad, Pizza, Cookie, Fish, Beef, Sandwich, Coffee, IceCreamCone,
  Wheat, Egg, Cherry, Apple, Carrot, ChefHat,
  BookOpen, BookMarked, Book, Library, ScrollText, Feather, Rocket, Ghost, Swords, HeartHandshake,
  Sparkles, Compass, Skull, Wand2, Landmark,
  Dumbbell, PersonStanding, Bike, Timer, Flame, Waves, Mountain, Footprints,
}

export function getIcon(name) {
  return REGISTRY[name] || UtensilsCrossed
}
