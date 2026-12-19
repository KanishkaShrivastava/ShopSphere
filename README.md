# ShopSphere 🛍️

![MERN Stack](https://img.shields.io/badge/Stack-MERN-green)
![Project Status](https://img.shields.io/badge/Status-Active%20Development-blue)
![Node.js](https://img.shields.io/badge/Backend-Node.js-green)
![React](https://img.shields.io/badge/Frontend-React.js-61DAFB)
![MongoDB](https://img.shields.io/badge/Database-MongoDB-green)
![License](https://img.shields.io/badge/Project-Learning%20Project-orange)

## 📖 Project Overview

**ShopSphere** is a full-stack e-commerce web application developed using the MERN stack (MongoDB, Express.js, React.js, and Node.js).

This project is a hands-on learning initiative aimed at understanding modern full-stack web development by building a real-world e-commerce platform from scratch.

The application provides a complete shopping experience, including product browsing, authentication, cart management, wishlist functionality, order placement, and administrative operations.

Through this project, I am strengthening my understanding of frontend development, backend architecture, RESTful APIs, database management, authentication, state management, version control, and application deployment.

---

## 🎯 Project Objectives

- Build a complete full-stack e-commerce application.
- Understand the MERN stack and how its technologies work together.
- Develop RESTful APIs using Node.js and Express.js.
- Implement secure authentication using JWT and bcrypt.
- Perform database operations using MongoDB and Mongoose.
- Manage global application state using Redux Toolkit.
- Implement role-based access control.
- Learn production builds and backend deployment.
- Strengthen debugging and problem-solving skills.
- Practice professional Git and GitHub workflows.

---

## 🚀 Features

### 👤 Customer Features

- User registration and login
- JWT-based authentication
- Product browsing
- Category-based filtering
- Product search and sorting
- Individual product details
- Shopping cart management
- Wishlist functionality
- Order placement
- Order history
- User profile management
- Responsive user interface

### 🛡️ Admin Features

- Admin dashboard
- Product management (CRUD)
- Category management
- Product image uploads
- Order management
- User management
- Role-based access control
- Protected administrative routes

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Component-based user interface |
| Vite | Development server and production builds |
| Tailwind CSS | Responsive styling |
| Redux Toolkit | Global state management |
| React Router | Client-side navigation |
| Axios | Backend API communication |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | Server-side runtime |
| Express.js | Backend framework and routing |
| MongoDB | NoSQL database |
| Mongoose | Database modeling and validation |
| JWT | Authentication and authorization |
| bcrypt | Password hashing |
| Cookies | Authentication token management |

### Development Tools

- Git & GitHub
- Visual Studio Code
- Postman
- MongoDB Compass
- npm

---

## 🏗️ Application Architecture

ShopSphere follows a client-server architecture where the React frontend communicates with the Express backend through RESTful APIs.

```text
          User / Browser
                 │
                 ▼
       React Production Build
                 │
                 ▼
        Node.js + Express
                 │
        ┌────────┴────────┐
        ▼                 ▼
   Authentication     RESTful APIs
        │                 │
        └────────┬────────┘
                 ▼
          MongoDB Database
```

The production frontend is served directly by the Express backend, allowing the entire application to operate through a single deployment URL.

---

## 📁 Project Structure

```text
ShopSphere/
│
├── server/
│   │
│   ├── client/              # React frontend source
│   │   ├── src/
│   │   ├── public/
│   │   ├── package.json
│   │   └── vite.config.js
│   │
│   ├── public/              # Production frontend build
│   ├── src/                 # Backend source code
│   ├── uploads/             # Product image uploads
│   ├── server.js            # Server entry point
│   ├── package.json
│   └── .env                 # Environment variables
│
├── .gitignore
└── README.md
```

### Production Repository Strategy

The project is structured to keep the frontend development source separate from the deployed backend.

- React source code is maintained locally.
- The optimized frontend build is stored inside `server/public`.
- Express serves the compiled frontend files.
- Backend APIs and the frontend operate through the same domain.
- Environment variables and sensitive credentials are excluded from GitHub.

---

## ⚙️ Installation and Setup

### Prerequisites

Before running the project, make sure you have installed:

- Node.js
- npm
- MongoDB or MongoDB Atlas
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/KanishkaShrivastava/ShopSphere.git
cd ShopSphere
```

### 2. Install Backend Dependencies

```bash
cd server
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` directory.

Example configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
NODE_ENV=development
```

Use the environment variable names expected by the backend configuration.

**Never commit actual credentials, database connection strings, or secret keys to GitHub.**

### 4. Start the Backend

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

---

## 💻 Local Frontend Development

If the React source code is available locally, install the frontend dependencies.

```bash
cd server/client
npm install
npm run dev
```

Frontend development URL:

```text
http://localhost:5173
```

The frontend development source is maintained separately from the production repository.

---

## 📦 Production Build

To generate the optimized React production build:

```bash
cd server/client
npm run build
```

Copy the generated files from:

```text
server/client/dist/
```

Into:

```text
server/public/
```

Start the backend:

```bash
cd server
npm start
```

Access the complete application through:

```text
http://localhost:5000
```

### Production Benefits

- Single application URL
- Unified frontend and backend hosting
- Simplified deployment architecture
- Same-origin API communication
- Optimized frontend assets
- Reduced deployment complexity

---

## 🔐 Authentication and Security

The application includes authentication and authorization mechanisms to protect user information and restrict access to administrative operations.

### Security Concepts Implemented

- JWT-based authentication
- Password hashing using bcrypt
- Cookie-based token handling
- Protected API routes
- Role-based authorization
- Environment variable management
- Admin access restrictions
- Backend request validation

---

## 📚 Learning Journey

ShopSphere is not just an e-commerce application; it is a practical learning project designed to strengthen my understanding of full-stack development.

Each feature represents a development concept that I have explored, implemented, tested, and improved throughout the project.

### 1. Frontend Development

**What I implemented:**

- Reusable React components
- Responsive layouts
- Product listing pages
- Product details pages
- Search and filtering
- Shopping cart interface
- Authentication forms

**What I learned:**

- React component architecture
- Props and state management
- React Hooks
- Conditional rendering
- Component lifecycle
- Responsive web design
- Client-side routing

### 2. Backend Development

**What I implemented:**

- Express server configuration
- RESTful API endpoints
- Route and controller architecture
- Middleware functions
- Product and category management
- Request and response handling

**What I learned:**

- Node.js fundamentals
- Express.js routing
- Middleware execution
- REST API architecture
- HTTP methods and status codes
- Asynchronous programming
- Centralized error handling

### 3. Database Management

**What I implemented:**

- MongoDB database integration
- Mongoose schemas and models
- Product and user collections
- CRUD operations
- Database queries
- Category-based product retrieval

**What I learned:**

- NoSQL database architecture
- MongoDB document structure
- Schema design
- Mongoose validation
- Database relationships
- Query filtering and sorting
- Database connection management

### 4. Authentication and Authorization

**What I implemented:**

- User registration
- User login
- Password hashing
- JWT authentication
- Protected routes
- Admin authorization

**What I learned:**

- Authentication vs. authorization
- JWT token generation and verification
- Password hashing with bcrypt
- Cookie-based authentication
- Role-based access control
- Authentication middleware
- Secure API development

### 5. State Management

**What I implemented:**

- Shopping cart state
- Wishlist state
- User authentication state
- Product state management

**What I learned:**

- Redux Toolkit fundamentals
- Global state management
- Redux slices and reducers
- Dispatching actions
- Using selectors
- Managing asynchronous API data
- Synchronizing frontend and backend state

### 6. API Integration

**What I implemented:**

- Axios configuration
- API request handling
- Product data retrieval
- Authentication requests
- Backend response processing

**What I learned:**

- HTTP request methods
- JSON data exchange
- Axios configuration
- Promise handling
- Async/await
- CORS configuration
- API debugging using Postman

### 7. Production Build and Deployment

**What I implemented:**

- Vite production builds
- Express static file serving
- Frontend and backend integration
- Single-domain application architecture
- Environment-based configuration

**What I learned:**

- Development vs. production environments
- Frontend bundling
- Static asset management
- Backend-hosted frontend architecture
- Production routing
- Deployment preparation

### 8. Git and GitHub

**What I implemented:**

- Git repository initialization
- Project version control
- GitHub repository management
- Git ignore configuration
- Project restructuring
- Production repository preparation

**What I learned:**

- Git staging and commits
- Remote repository management
- Branch management
- Tracking file changes
- Managing project history
- Excluding sensitive files
- Maintaining organized repositories

---

## 🧩 Challenges Faced and Solutions

### Challenge 1: Frontend and Backend Communication

**Problem:**  
Initially, I struggled to connect the React frontend with the Express backend and understand how API requests were processed.

**Solution:**  
I configured Axios, implemented RESTful routes, and tested endpoints using Postman.

**Learning outcome:**  
Developed a better understanding of client-server architecture and API communication.

### Challenge 2: Authentication Errors

**Problem:**  
I encountered `401 Unauthorized` errors while accessing protected administrative APIs.

**Solution:**  
I investigated JWT verification, authentication middleware, token handling, and role-based access restrictions.

**Learning outcome:**  
Improved my understanding of authentication, authorization, and protected routes.

### Challenge 3: React Rendering Errors

**Problem:**  
The application displayed blank pages when React attempted to render MongoDB objects directly.

**Solution:**  
I normalized backend responses and accessed the required object properties before rendering them.

**Learning outcome:**  
Improved my understanding of React rendering, data transformation, and API response structures.

### Challenge 4: MongoDB Integration

**Problem:**  
Understanding how frontend data, backend models, and MongoDB documents connect was initially challenging.

**Solution:**  
I worked with Mongoose schemas, models, database queries, and CRUD operations.

**Learning outcome:**  
Developed practical knowledge of database integration and data persistence.

### Challenge 5: Production Build Integration

**Problem:**  
Initially, I was confused about the difference between the Vite development server and a production-ready application.

**Solution:**  
I generated an optimized React build and configured Express to serve the compiled frontend files.

**Learning outcome:**  
Understood how full-stack applications can operate through a single server and deployment URL.

### Challenge 6: Git Repository Management

**Problem:**  
Managing frontend source files, backend files, generated builds, and sensitive credentials within the repository required careful organization.

**Solution:**  
I introduced `.gitignore` rules and restructured the project for backend-based deployment.

**Learning outcome:**  
Improved my understanding of professional repository organization and version control practices.

---

## 📊 Skills Gained

| Skill | Learning Progress |
|---|---|
| HTML, CSS & JavaScript | Implemented |
| React.js | Implemented |
| Tailwind CSS | Implemented |
| Redux Toolkit | Implemented |
| Node.js | Implemented |
| Express.js | Implemented |
| RESTful APIs | Implemented |
| MongoDB & Mongoose | Implemented |
| JWT Authentication | Implemented |
| Role-Based Authorization | Under testing |
| File Uploads | Under refinement |
| Git & GitHub | Practiced |
| Production Builds | Implemented |
| Cloud Deployment | In progress |

---

## 🗺️ Development Roadmap

### Phase 1 – Frontend Development

- [x] Project initialization
- [x] Responsive homepage
- [x] Product listing
- [x] Product details page
- [x] Category filtering
- [x] Product search
- [x] Shopping cart interface
- [x] Authentication interface

### Phase 2 – Backend Development

- [x] Express server setup
- [x] MongoDB integration
- [x] Product models
- [x] Product CRUD APIs
- [x] Category management
- [x] User registration
- [x] User login
- [x] JWT authentication
- [x] Authorization middleware

### Phase 3 – Full-Stack Integration

- [x] Axios configuration
- [x] Frontend and backend communication
- [x] Product data integration
- [x] Redux Toolkit integration
- [ ] Complete cart persistence testing
- [ ] Complete wishlist testing
- [ ] End-to-end order flow testing
- [ ] Admin authorization testing

### Phase 4 – Production and Deployment

- [x] React production build
- [x] Express static file serving
- [x] GitHub repository preparation
- [ ] Cloud database configuration
- [ ] Production deployment
- [ ] Live application testing
- [ ] Final documentation

---

## 🚧 Future Improvements

- Comprehensive form validation
- Improved API error handling
- Payment gateway integration
- Product reviews and ratings
- Order tracking
- Enhanced admin analytics
- Cloud-based image storage
- Automated testing
- Improved loading states
- Performance optimization
- Production security improvements

---

## 🧪 Testing

Postman is used to test backend APIs and verify communication between the application and database.

### API Testing Areas

- User registration and login
- Authentication and authorization
- Product CRUD operations
- Category management
- Cart operations
- Order management
- Protected routes
- Admin permissions

Testing and refinement are ongoing.

---

## 📈 Key Takeaways

Developing ShopSphere has helped me understand how individual technologies combine to create a complete full-stack application.

Through this project, I have gained practical experience in:

- Full-stack application architecture
- Frontend and backend integration
- RESTful API development
- Database design and management
- Authentication and authorization
- Global state management
- Debugging and problem-solving
- Version control
- Production build preparation
- Application deployment

This project has also strengthened my ability to approach technical challenges systematically, identify errors, research solutions, and improve existing implementations.

---

## 📌 Project Status

**Active Development** 🚧

ShopSphere is an ongoing learning project. New features, improvements, and optimizations are being added as I continue developing my skills as a MERN stack developer.

The primary goal of this project is to transform theoretical knowledge into practical development experience by building and maintaining a real-world application.

---
## 👩‍💻 Author

**Kanishka Shrivastava**

Aspiring Full-Stack MERN Developer

- GitHub: [KanishkaShrivastava](https://github.com/KanishkaShrivastava)
- Project: [ShopSphere](https://github.com/KanishkaShrivastava/ShopSphere)
- Live Website: (https://shopsphere-llem.onrender.com)

---

## ⭐ Acknowledgements

This project is part of my continuous journey in learning full-stack web development.

I would like to acknowledge the guidance, learning resources, and practical challenges that have helped me improve my understanding of modern web technologies.

If you find this project interesting, feel free to explore the repository and provide feedback.

---

**Built with curiosity, consistency, and a passion for learning.**