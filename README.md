📰 NewsFlash: A Modern News Web Application
NewsFlash is a modern, full-stack web application designed for creating, managing, and displaying news content. It features a powerful, dual-mode admin panel that allows for both AI-powered article generation and manual PDF uploads, with a dynamic, server-rendered homepage to display the content.

The project is built with a cutting-edge tech stack, prioritizing developer experience, type safety, and performance.

✨ Key Features
Dual-Mode Content Management:

AI Composer: Generate entire news articles, including headlines and content, by simply providing a topic. Features AI-powered image generation to accompany articles.

PDF Upload System: Manually upload existing news articles as PDF files. Metadata is stored in a local database, and files are served statically.

Dynamic Homepage: The main feed automatically fetches and displays published articles from the local database.

Password-Protected Admin Panel: Secure a.rea for managing content, ensuring only authorized users can create or upload articles.

Local Database: Utilizes SQLite with Prisma ORM for simple, file-based database management that works out-of-the-box.

Static File Serving: Uploaded PDFs are stored locally and served efficiently through the Next.js public directory.

🚀 Tech Stack
This project leverages a modern set of technologies to deliver a robust and efficient application.

Technology	Purpose
Next.js	The core React framework. Used for its powerful features like Server Components, the App Router for file-based routing, and API Routes.
TypeScript	Provides static typing for the entire project, reducing bugs and improving code quality and developer experience.
Tailwind CSS	A utility-first CSS framework used for rapidly building modern, responsive user interfaces without leaving the HTML.
Prisma	A next-generation ORM that makes database access easy and type-safe. It's used to define the schema and interact with the database.
SQLite	A simple, lightweight, file-based SQL database engine. Perfect for local development and small-to-medium scale applications.
Lucide React	A beautiful and consistent icon library used throughout the UI for a clean and modern look.
Shadcn/ui	A collection of re-usable UI components built with Radix UI and Tailwind CSS, used for elements like Cards, Buttons, and Forms.

Export to Sheets
🛠️ Getting Started
Follow these steps to get a local copy of the project up and running.

Prerequisites
Node.js (v18 or later)

npm or yarn

Installation & Setup
Clone the repository:

Bash

git clone <your-repository-url>
cd <repository-folder>
Install dependencies:

Bash

npm install
Set up the Database:
This command will create your local SQLite database file (dev.db) and set up the Article table based on your Prisma schema.

Bash

npx prisma migrate dev --name init
Run the development server:

Bash

npm run dev
The application should now be running at http://localhost:9002.

📂 Folder Structure
The project follows a standard Next.js App Router structure.

.
├── prisma/
│   └── schema.prisma       # Prisma schema for the database models
├── public/
│   └── uploads/            # Directory where uploaded PDFs are stored
├── src/
│   ├── app/
│   │   ├── admin/          # The password-protected admin panel page
│   │   ├── api/
│   │   │   └── upload/     # The API route for handling PDF uploads
│   │   └── page.tsx        # The main homepage, which fetches and displays articles
│   ├── components/
│   │   ├── admin-panel.tsx # The main component for the admin UI (with tabs)
│   │   └── news-feed.tsx   # The component that renders the list of articles
│   ├── lib/
│   │   └── prisma.ts       # Prisma client initialization
└── package.json            # Project dependencies and scripts