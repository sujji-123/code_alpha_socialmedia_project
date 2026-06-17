# Social Media Platform

A full-stack social media platform built using the MERN stack.

## Features

* User Registration & Login
* JWT Authentication
* Profile Management
* Profile Picture Upload
* Create Posts
* Upload Images
* Like Posts
* Comment on Posts
* Friend Requests
* Friends List
* Notifications
* Stories
* Real-time Chat using Socket.io
* Password Reset
* Cloudinary Image Storage
* MongoDB Atlas Database

## Tech Stack

### Frontend

* React
* TypeScript
* Vite
* Tailwind CSS
* Axios
* Socket.io Client

### Backend

* Node.js
* Express.js
* MongoDB Atlas
* Mongoose
* JWT
* Socket.io
* Cloudinary
* Multer

## Project Structure

```text
codealpha-social-media/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── utilities/
│   └── package.json
│
├── package.json
├── yarn.lock
└── README.md
```

## Installation

### Clone Repository

```bash
git clone <your-repository-url>
cd codealpha-social-media
```

### Install Dependencies

```bash
yarn install
```

## Environment Variables

Create:

### backend/.env

```env
PORT=5000

mongoUrl=YOUR_MONGODB_ATLAS_CONNECTION_STRING

JWT_SECRET=YOUR_SECRET_KEY

CLOUD_NAME=YOUR_CLOUDINARY_CLOUD_NAME
API_KEY=YOUR_CLOUDINARY_API_KEY
API_SECRET=YOUR_CLOUDINARY_API_SECRET

EMAIL_USER=YOUR_EMAIL
EMAIL_PASS=YOUR_APP_PASSWORD
```

### frontend/.env

```env
VITE_BASE_URL=http://localhost:5000
```

## Run Backend

```bash
yarn workspace backend dev
```

## Run Frontend

```bash
yarn workspace frontend dev
```

## Run Entire Monorepo

```bash
yarn dev
```

## MongoDB Atlas

This project uses MongoDB Atlas as the cloud database.

## Cloudinary

Cloudinary is used for:

* Profile Pictures
* Post Images
* Story Images

## Socket.io

Socket.io is used for:

* Real-time Messaging
* Notifications
* Live Updates

## Author

Developed as a MERN Stack Social Media Platform project.
