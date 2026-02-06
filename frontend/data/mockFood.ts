export interface Dish {
  id: string;
  name: string;
  restaurant: string;
  price: number;
  calories: number;
  image: string; // URL or base64
  tags: string[]; // e.g., 'Vegan', 'Halal', 'Spicy'
  emotions: string[]; // e.g., 'calm', 'energy'
  rating: number;
  time: string; // '20-30 min'
}

export const mockDishes: Dish[] = [
  {
    id: '1',
    name: 'Avocado Toast & Poached Egg',
    restaurant: 'Green Cafe',
    price: 12.50,
    calories: 450,
    image: 'https://images.unsplash.com/photo-1525351484163-7529414395d8?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
    tags: ['Healthy', 'Breakfast', 'Vegetarian'],
    emotions: ['focus', 'energy'],
    rating: 4.8,
    time: '15-20 min'
  },
  {
    id: '2',
    name: 'Spicy Miso Ramen',
    restaurant: 'Tokyo Noodle House',
    price: 16.00,
    calories: 680,
    image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
    tags: ['Spicy', 'Warm', 'Comfort'],
    emotions: ['sadness', 'calm'], // Comfort food
    rating: 4.9,
    time: '25-35 min'
  },
  {
    id: '3',
    name: 'Quinoa Buddha Bowl',
    restaurant: 'Fresh Roots',
    price: 14.00,
    calories: 520,
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
    tags: ['Vegan', 'Gluten-Free', 'Organic'],
    emotions: ['calm', 'love'],
    rating: 4.7,
    time: '20-30 min'
  },
  {
    id: '4',
    name: 'Double Cheeseburger',
    restaurant: 'Burger Joint',
    price: 10.50,
    calories: 850,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
    tags: ['Meat', 'Indulgence'],
    emotions: ['sadness', 'stress'], // Comfort eating
    rating: 4.5,
    time: '15-25 min'
  },
  {
    id: '5',
    name: 'Salmon Poke Bowl',
    restaurant: 'Aloha Poke',
    price: 18.00,
    calories: 550,
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=60',
    tags: ['Seafood', 'Fresh', 'Protein'],
    emotions: ['energy', 'focus'],
    rating: 4.6,
    time: '10-20 min'
  }
];
