# AI-Powered Physiotherapy Finder

This is a web-based application that helps users in Mumbai find the nearest physiotherapists on an interactive map, and provides an AI-powered physiotherapy chatbot with a unique UI that works both offline and online.

## Tech Stack

- **Frontend:** React, Leaflet
- **Backend:** Flask, Python
- **Database:** JSON files for data
- **Maps:** Leaflet, OpenStreetMap
- **Chatbot:**
  - **Offline:** Local JSON dataset
  - **Online:** OpenAI API (GPT-3.5-turbo)
- **APIs:** Web Speech API

## Features

### Map System
- Interactive map with physiotherapist locations in Mumbai.
- Information cards for each physiotherapist with details like name, clinic, address, contact, rating, and experience.
- "Find Nearest Physiotherapist" feature using browser geolocation.
- "Get Directions" link that opens Google Maps.
- Search and filter by specialization, rating, and area.

### Chatbot
- Unique UI with a floating avatar.
- Works both offline (using a local FAQ dataset) and online (using OpenAI).
- Voice input and output using the Web Speech API.
- Card-based replies for exercises (placeholder implementation).
- Dark/Light mode toggle.

## Setup and Running the Application

### Prerequisites

- Node.js and npm
- Python and pip

### Backend Setup

1.  Navigate to the `backend` directory:
    ```bash
    cd backend
    ```
2.  Install the required Python packages:
    ```bash
    pip install -r requirements.txt
    ```
3.  Set your OpenAI API key as an environment variable:
    ```bash
    export OPENAI_API_KEY="your_openai_api_key"
    ```
    If you don't set the API key, the chatbot will work in offline mode only.
4.  Run the Flask server:
    ```bash
    python app.py
    ```
    The backend will be running at `http://localhost:5000`.

### Frontend Setup

1.  Navigate to the `frontend` directory:
    ```bash
    cd frontend
    ```
2.  Install the required npm packages:
    ```bash
    npm install
    ```
3.  Run the React application:
    ```bash
    npm start
    ```
    The frontend will be running at `http://localhost:3000`.

## Future Expansion Ideas

- Appointment Booking
- Patient Profiles
- Video Consultations
- Feedback & Ratings
- Wearable Integration
