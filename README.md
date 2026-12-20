# 🌐 Net Watch

### Community-Powered Telecom Intelligence Platform

[![Live Demo](https://img.shields.io/badge/Live-Demo-brightgreen)](https://net-watch-7dd92.web.app/)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-black?logo=github)](https://github.com/Toslim-Aman/Net-Watch)
[![React](https://img.shields.io/badge/React-18-blue?logo=react)](https://react.dev/)
[![Firebase](https://img.shields.io/badge/Firebase-11-orange?logo=firebase)](https://firebase.google.com/)

**Net Watch** is a community-powered telecom intelligence platform designed to help mobile users understand location-based network experiences through community reports, interactive heatmaps, and operator comparisons.

The platform aims to connect mobile users and telecom operators by transforming user-reported network experiences into meaningful local insights.

🔗 **Live Demo:** https://net-watch-7dd92.web.app/

---

## 📌 Problem Statement

Mobile users frequently experience poor network coverage, slow internet speeds, call drops, and connectivity issues in specific locations.

However, finding reliable, location-specific information about different mobile operators can be difficult.

Net Watch addresses this problem by providing a platform where users can share their network experiences and explore aggregated community feedback.

## 💡 Our Solution

Net Watch allows users to:

- Submit network experience reports.
- Explore area-based network quality through interactive heatmaps.
- Compare mobile operators based on community feedback.
- View network insights and reported connectivity issues.
- Explore localized network experience information.

Our goal is to make telecom network experiences more transparent and accessible.

## ✨ Key Features

- **Interactive Network Heatmap:** Visualize reported network experiences across selected areas.
- **User Reports:** Submit feedback about signal quality, internet experience, and connectivity issues.
- **Operator Comparison:** Compare operators using available community reports.
- **Network Insights:** Explore aggregated information about local network experiences.
- **Data Availability Indicators:** Distinguish areas with limited reports from areas with more community feedback.
- **Bangla-Friendly Insights:** Make network information easier to understand for local users.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend user interface |
| Vite | Development and build tool |
| Tailwind CSS | Styling |
| Firebase | Backend services |
| Cloud Firestore | Database |
| Leaflet | Interactive maps |
| Recharts | Data visualization |
| Lucide React | Icons |
| Firebase Hosting | Deployment |

## 🏗️ Project Structure

```text
Net-Watch/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── AreaOperatorHeatMap.jsx
│   │   ├── CumillaHeatMap.jsx
│   │   ├── DataStates.jsx
│   │   ├── Layout.jsx
│   │   └── StatusBadge.jsx
│   │
│   ├── constants/
│   │   └── telecom.js
│   │
│   ├── data/
│   │   └── demoReports.js
│   │
│   ├── pages/
│   │   ├── AboutPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── NetworkInsightsPage.jsx
│   │   ├── OperatorComparisonPage.jsx
│   │   └── ReportProblemPage.jsx
│   │
│   ├── services/
│   │   └── reportsService.js
│   │
│   ├── utils/
│   │   ├── analytics.js
│   │   └── banglaSummary.js
│   │
│   ├── firebase.js
│   ├── index.css
│   ├── App.jsx
│   └── main.jsx
│
├── .env.example
├── firebase.json
├── package.json
├── tailwind.config.js
└── vite.config.js
```

## 🚀 Getting Started

Follow these steps to run Net Watch locally.

### Prerequisites

- Node.js (LTS recommended)
- npm
- Git
- A Firebase project

### 1. Clone the repository

```bash
git clone https://github.com/Toslim-Aman/Net-Watch.git
```

### 2. Navigate to the project directory

```bash
cd Net-Watch
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure Firebase

Create a `.env` file in the project root and configure the Firebase environment variables according to `.env.example`.

Use your own Firebase project configuration. Never commit private API keys or credentials.

### 5. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

### 6. Build for production

```bash
npm run build
```

## 📊 Data Transparency

Net Watch uses community-reported information to represent local network experiences.

- Demo data, where present, should be distinguished from actual user-submitted reports.
- Areas with insufficient reports should not be presented as verified network conditions.
- Community feedback represents reported experiences, not official telecom coverage measurements.

## 🔮 Future Improvements

- Automatic network performance measurement through a mobile application.
- More advanced report validation and duplicate detection.
- User contribution points and reward system.
- Telecom operator analytics dashboard.
- Expanded location coverage across Bangladesh.
- More detailed network performance insights.
- Partnerships with telecom operators for anonymized network data.

## 🎯 Project Background

Net Watch was developed as a hackathon project focused on solving real-world problems in the telecommunications sector.


## 📄 License

This project is currently available as a public GitHub repository. A formal open-source license has not yet been selected.

---

**Know Your Network. Report Problems. Improve Connectivity.**

⭐ If you find this project interesting, consider giving the repository a star!
