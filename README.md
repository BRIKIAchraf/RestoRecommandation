# VIVORA AI - Human OS + Food Experience Platform

Vivora AI is a comprehensive mobile application designed to manage your well-being through an "Emotion-First" approach. It combines food recommendations, health tracking, and budget management into a single "Human OS".

## 🚀 Key Features (MVP)

### 1. 🏠 Home Screen (Human OS Dashboard)
- **Emotion Selector**: Tell the app how you feel (Calm, Energy, Love, Focus, Sadness).
- **Daily Summary**: At-a-glance view of your Energy, Health, and Budget.
- **Dynamic Theming**: The app's color accents change subtly based on your selected emotion.

### 2. 🍽️ Food & Mood Module
- **Smart Recommendations**: Suggests meals based on your current emotion (e.g., Comfort food for Sadness, Protein-rich for Energy).
- **Filtering**: Easily filter by categories like Vegan, Healthy, Asian, etc.
- **Detailed Dish Cards**: View calories, preparation time, and tags for each dish.

### 3. ⚙️ Backend Architecture
- **FastAPI**: High-performance Python backend.
- **MongoDB**: Scalable NoSQL database for storing user logs and food data.
- **Scalable Design**: Modular API structure ready for expansion.

## 🛠️ Tech Stack

- **Frontend**: React Native (Expo), TypeScript, Zustand (State Management), Expo Router.
- **Backend**: FastAPI (Python), Motor (Async MongoDB Driver).
- **Database**: MongoDB.
- **Styling**: StyleSheet, Lucide Icons, Custom Design System ("Emotion-Tech Premium UI").

## 🏃‍♂️ How to Run

1.  **Backend**:
    The backend runs on port 8001. It starts automatically via supervisor.
    To restart: `sudo supervisorctl restart backend`

2.  **Frontend**:
    The frontend runs on port 3000 (Expo).
    To restart: `sudo supervisorctl restart expo`

## 📱 User Guide

1.  Open the app.
2.  Select your current emotion from the top selector.
3.  Go to the "Food" tab to see recommendations tailored to that emotion.
4.  Check the Home screen for your daily overview.
