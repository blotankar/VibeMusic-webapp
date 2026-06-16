# 🎵 VibeTogether

VibeTogether is a full‑stack music web application built using **React** for the frontend and **Node.js / Express** for the backend. It is designed to deliver a shared music experience, with real‑time features powered by **Socket.IO**.

---

## 📁 Project Structure

```
VIBETOGETHER-MAIN
│
├── public/              # Static public files
├── src/                 # React frontend source code
│   ├── components/      # Reusable React components
│   ├── App.jsx          # Main App component
│   ├── App.css          # App styling
│   ├── index.js         # React entry point
│   ├── socket.js        # Socket.IO client configuration
│   └── ...
│
├── server/              # Backend server
│   ├── node_modules/    # Backend dependencies
│   ├── server.js        # Express/Socket.IO server entry
│   ├── package.json     # Backend dependencies
│   └── package-lock.json
│
├── package.json         # Frontend dependencies
├── package-lock.json
├── README.md            # Project documentation
├── .gitignore
```

---

## 🚀 Features

* Music playback interface
* Frontend built with React
* Backend built with Node.js & Express
* Real‑time communication using Socket.IO
* Modular and scalable structure

---

## 🛠️ Technologies Used

### Frontend

* React
* JavaScript (ES6)
* HTML5 & CSS3

### Backend

* Node.js
* Express.js
* Socket.IO

---

## ▶️ How to Run the Project

### 1️⃣ Run the Backend Server

Open a terminal and navigate to the `server` folder:

```bash
cd server
npm install
node server.js
```

> The backend server usually runs on `http://localhost:5000` (check `server.js` for the exact port).

---

### 2️⃣ Run the Frontend (React App)

Open **another terminal** in the project root folder:

```bash
npm install
npm start
```

✅ The React app will start at:

```
http://localhost:3000
```

---

## 🔌 Important Notes

* Make sure the **backend server is running before the frontend**.
* The frontend communicates with the backend using **Socket.IO** (configured in `src/socket.js`).
* If ports clash, React will prompt to use another port — select **Yes**.

---

## 🐞 Common Issues

* **npm command not found** → Install Node.js
* **Port already in use** → Stop old servers or change port
* **Socket not connecting** → Ensure backend is running and ports match

---

## 📌 Future Enhancements

* User authentication
* Playlists & queue system
* Improved UI/UX
* Music streaming API integration

---

## 👩‍💻 Author

Created as a learning project for building real‑time full‑stack applications.

---

Feel free to customize and extend this project 🎧✨
