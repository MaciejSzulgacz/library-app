# 📚 Personal Library App

A full-stack web application for managing a personal book collection. Users can import books directly from the **Google Books API**, rate them, comment, and manage their private library. The application supports full internationalization (English/Polish) and includes a comprehensive test suite.

## 🚀 Features

* **Google Books Integration:** Import books by author name using external API.
* **User Authentication:** Secure login using JWT (JSON Web Tokens).
* **Personal Collection:** Add books, remove them, and view details.
* **Social Features:**
    * Like/Unlike books.
    * Add personal notes/comments.
    * View community comments (see what others think about the same book).
* **Privacy:** Users see only their own library, but comments are shared across the platform for the same book.
* **Internationalization:** Full support for English and Polish languages (auto-detected).
* **Responsive Design:** Modern UI built with Tailwind CSS.

## 🛠 Tech Stack

### Backend
* **Python 3.12+**
* **Django 5.x** & **Django REST Framework**
* **JWT** (Simple JWT) for authentication
* **Pytest** & **Pytest-Django** for testing
* **SQLite** (Development DB)

### Frontend
* **React 18**
* **Vite** (Build tool)
* **Tailwind CSS** (Styling)
* **Axios** (API requests with interceptors)
* **React Router DOM**
* **i18next** (Internationalization)
* **React Toastify** & **SweetAlert2** (Notifications)

---

## ⚙️ Installation & Setup

### Prerequisites
* Node.js & npm
* Python 3.x

### 1. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

pip install -r requirements.txt

# Migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Compile translations
python manage.py compilemessages

# Run server
python manage.py runserver
```

### 2. Frontend Setup

```bash
cd frontend
npm install

# Run development server
npm run dev
```

The app should be available at http://localhost:5173

## 🧪 Testing

The backend is fully covered with unit and integration tests using `pytest`.

```bash
cd backend
pytest
```

Testing Strategy:

- Models: Verification of DB relationships and creation logic.
- Services: Mocking Google Books API to test import logic without hitting external endpoints.
- Views: Testing security (permissions), privacy (data isolation between users), and CRUD operations.

## 🐧 Linux Configuration (Troubleshooting)

If you encounter the `ENOSPC: System limit for number of file watchers reached` error while running `npm run dev`:

* **Cause:** The default file watcher limit on many Linux distributions is too low for modern frontend tools like Vite.
* **Fix:** Increase the limit permanently by running:
  ```bash
  echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
  sudo sysctl -p

## 🔌 API Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/import/` | Import books from Google API by author | ✅ |
| `GET` | `/api/books/` | Get list of user's books | ✅ |
| `GET` | `/api/books/<id>/` | Get details of a specific book | ✅ |
| `PATCH` | `/api/books/<id>/` | Update book (e.g. add comment/like) | ✅ |
| `DELETE`| `/api/books/<id>/` | Remove book from library | ✅ |

## 💡 Developer Notes & Key Decisions

During the development process, several architectural and technical decisions were made:

### 1. Handling Google Books Data
* **Decision:** Authors are stored as a simple string instead of a Many-to-Many relationship.
* **Reasoning:** The Google Books API data is often inconsistent. For a personal library scale, simplifying the schema to strings prevents unnecessary complexity with dirty data cleanup.

### 2. Single Comment Policy
* **Decision:** Users can only add one comment per book (which can be edited later).
* **Reasoning:** This design follows the standard set by major review platforms like Amazon or Goodreads. A review represents the user's current opinion on the item. Allowing only one review per user keeps the data structured and prevents spam, while still allowing users to update their thoughts as their opinion evolves.

### 3. Synchronous Import & API Limits
* **Decision:** The import function is synchronous and capped at 40 results (Google API's single-page limit).
* **Reasoning:** Fetching a prolific author's entire bibliography (e.g., 200+ books) would require loop-based pagination. Doing this synchronously would lead to long loading times and potential HTTP 504 (Gateway Timeout) errors.
* **Scalability Note:** In a production-grade application, this would be refactored into an asynchronous background task (using **Celery & Redis**) to handle pagination and rate limiting without blocking the user interface.

### 4. Axios Interceptors & Auth Flow
* **Decision:** Axios interceptors manage global headers (JWT, Language) and enforce an "Auto-Logout" policy on 401 errors.
* **Reasoning:** Centralizing headers guarantees that backend validation messages always match the frontend language. For authentication, immediately redirecting to login upon token expiration is a secure and robust solution for the MVP, avoiding the complexity of silent token rotation.

## 🔮 Roadmap & Future Improvements

* **Public Registration:** Create a Sign-Up page so users can register without CLI access.
* **Dockerization:** Add `Dockerfile` and `docker-compose` for easier deployment.
* **User Profile:** Allow users to upload avatars and change bio.