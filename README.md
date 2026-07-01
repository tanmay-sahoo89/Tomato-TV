<div align="center">
  <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Tomato.png" alt="Tomato TV Logo" width="120" />
  <h1 style="color: #FF6347;">Tomato TV</h1>
  <p><b>A modern, high-performance OTT web application built with React & Vite.</b></p>
  
  <p>
    <img alt="React" src="https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
    <img alt="Vite" src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" />
    <img alt="TailwindCSS" src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" />
  </p>
</div>

---

## 🌟 About The Project

Tomato TV is a premium movie browsing experience heavily inspired by modern streaming platforms like Netflix. It features a rich, dark-mode aesthetic with dynamic hover effects, smooth micro-animations, and a highly responsive grid layout.

Built for speed and visual excellence, the application uses a local `movies.json` dataset but is equipped with Node scripts to hydrate and enrich this data directly from the **TMDB (The Movie Database)** API—ensuring high-resolution posters, backdrops, and authentic YouTube trailers.

## ✨ Features

- **Hero Banner:** Dynamic featured movie showcase with a Netflix-style layout and direct trailer playback.
- **Dynamic Content Rows:** Smooth-scrolling carousels for Trending, Top Rated, and Genre-specific collections.
- **Quick-View Modal:** Click any movie to instantly view its trailer, synopsis, top cast, runtime, and ratings without leaving the page.
- **Live Search & Filtering:** Debounce-optimized instant search and category filters.
- **My List:** Context-based state management allowing users to save their favorite movies.
- **Resilient Image Loading:** Defense-in-depth UI fallbacks to elegantly handle missing network images or API failures.

## 🛠 Tech Stack

- **Framework:** React 18
- **Build Tool:** Vite
- **Routing:** React Router v6
- **Styling:** Tailwind CSS (configured for a sleek, glassmorphic dark theme)
- **Data Hydration:** Node.js (for the TMDB metadata rebuild script)

---

## 🚀 Getting Started

### Prerequisites

You need [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/yourusername/tomato-tv.git
   cd tomato-tv
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the development server:**

   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:5173` (or the port specified in your terminal).

---

## 🗄️ Data Management & TMDB Integration

This project uses a static `src/data/movies.json` file for blazing-fast local development without rate limits.

However, if you want to update the dataset with fresh high-res posters and new YouTube trailers, we have provided a built-in Node script that securely fetches real-time data from TMDB.

**To rebuild the local dataset:**

1. Get a free API key from [TMDB](https://www.themoviedb.org/documentation/api)
2. Run the included hydration script:
   ```bash
   node scripts/rebuild-movies.mjs YOUR_TMDB_API_KEY
   ```
   _(This script intelligently fuzzy-matches titles, removes duplicates, fetches YouTube trailer keys, and writes the clean data back to `movies.json`)_

---

## 🎨 Design Philosophy

> _"Design is a complete premium, and everything must achieve the stated outcome."_

Tomato TV was designed with a focus on **visual excellence**. We eschew generic UI for curated color palettes (featuring subtle blue & gold accents), modern typography, and an interface that feels alive. Elements react to user intent with smooth scaling and opacity transitions, ensuring the user is "wowed" at first glance.

---

<div align="center">
  <sub>Built with 💛 (and maybe 87 cups of coffee) by Tanmay.</sub>
</div>
