# Eventify – Event Ticket Booking System

[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-181717?logo=github)](https://github.com/Prakash0405/event-ticket-booking)

Eventify is a full-stack event ticket booking platform built to make discovering events and booking tickets simple for customers, while giving administrators tools to manage events and bookings from a dedicated dashboard.

The application provides a public event-discovery experience, customer accounts and booking management, and an administrative area for managing the event lifecycle.


## Demo Video

Watch the complete walkthrough of Eventify:

## youtube
[demo](https://youtu.be/q_Imv26UNqg)

## GIF
![](https://github.com/Prakash0405/event-ticket-booking/blob/main/demo/Eventify.gif)



The demo covers:
- Customer registration and login
- Event discovery and ticket booking
- My Bookings and booking management
- Admin dashboard and event management
- Creating, editing, publishing, and cancelling events


## Features

### Customer / User

- Register and log in to an account.
- Browse and discover published events.
- View event details, artists, gallery images, and available ticket types.
- Select ticket types and quantities to make a booking.
- View personal bookings.
- Cancel eligible bookings.
- Manage profile information.

### Admin

- Access a dedicated admin dashboard.
- Create, view, update, and manage events.
- Save events as drafts and continue editing them.
- Publish events and cancel events.
- Add and manage artists associated with events.
- Add and manage event gallery images.
- Configure ticket types, prices, and quantities.
- View and manage customer bookings.
- View the public website in a guest-style experience without using customer booking functionality.

### Event lifecycle

Events support the following statuses:

- **Draft** – an event being prepared and edited by an administrator.
- **Published** – an event available to customers on the public website.
- **Cancelled** – an event that has been cancelled and is not available for new customer bookings.

## Screenshots


| Home page | Events listing |
| --- | --- |
| ![Home page](screenshots/home.png) | ![Events listing](screenshots/events.png) |

| Event details | Login / Registration |
| --- | --- |
| ![Event details](screenshots/event-details.png) | ![Authentication](screenshots/login.png) |

| Customer bookings | Admin dashboard |
| --- | --- |
| ![My bookings](screenshots/my-bookings.png) | ![Admin dashboard](screenshots/admin-dashboard.png) |

| Manage events | Create / Edit event |
| --- | --- |
| ![Manage events](screenshots/manage-events.png) | ![Event wizard](screenshots/create-edit-event.png) |

## Technology Stack

### Frontend

- React `19.3.1`
- React Router `7.18.7`
- Tailwind CSS `4.3.5`
- Vite `8.4.0`
- Axios `1.22.0` (API communication)
- GSAP `3.15.1` (UI animations)
- Lucide React `1.91.0` (icons)
- JavaScript (ES modules)

### Backend

- Python
- Django
- Django REST Framework

### Supporting services

- PostgreSQL
- Redis
- Docker Compose (for local PostgreSQL and Redis services)

## Getting Started

Follow the instructions below to run the project locally.

### Prerequisites

Install the following before starting:

- Git
- Python and pip
- Node.js and npm
- Docker Desktop / Docker Engine with Docker Compose

### 1. Clone the repository

```bash
git clone https://github.com/Prakash0405/event-ticket-booking.git
cd event-ticket-booking
```

### 2. Configure environment variables

Create a local `.env` file from the example:

**macOS / Linux**
```bash
cp .env.example .env
```

**Windows PowerShell**
```powershell
Copy-Item .env.example .env
```

Open `.env` and replace the example database password with a secure local development password. Keep local secrets out of Git.

The example file contains configuration for PostgreSQL and Redis:

```env
DB_NAME=eventify_db
DB_USER=eventify_user
DB_PASSWORD=replace-with-your-database-password
DB_HOST=localhost
DB_PORT=5432

REDIS_HOST=localhost
REDIS_PORT=6379
```

### 3. Start PostgreSQL and Redis

The repository includes a `docker-compose.yml` file for these services.

```bash
docker compose up -d
```

To check the service status:

```bash
docker compose ps
```

### 4. Set up and run the Django backend

Open a terminal at the repository root:

```bash
cd backend
```

Create and activate a virtual environment.

**Windows PowerShell**
```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**macOS / Linux**
```bash
python3 -m venv venv
source venv/bin/activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Apply database migrations:

```bash
python manage.py migrate
```

Start the development server:

```bash
python manage.py runserver
```

The Django development server is available at:

```text
http://127.0.0.1:8000/
```

If the project requires additional environment variables beyond those in `.env.example`, configure them according to the backend settings before starting the server.

### 5. Set up and run the React frontend

Open a second terminal at the repository root:

```bash
cd frontend
```

Install frontend dependencies:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL printed by Vite in the terminal (commonly `http://localhost:5173/`).

### 6. Stop supporting services

When you have finished working, stop PostgreSQL and Redis:

```bash
docker compose down
```

To remove the local database and Redis volumes as well, use the following command. **This permanently deletes the data stored in those Docker volumes.**

```bash
docker compose down -v
```

> Test results are intentionally not stated here; add only results from a test run that has actually been completed.

## AI Usage

AI tools were used as development assistance in the following areas:

### 1. Test-case assistance

ChatGPT was used to help prepare, review, and refine test cases for the Event Ticket Booking System. This assistance helped identify expected behaviour, consider relevant scenarios, and organize test coverage for the application's features.

The test cases were reviewed in the context of the project's requirements. AI-generated suggestions were treated as assistance and not as a replacement for understanding or validating the application.

### 2. Frontend enhancement – Antigravity

Antigravity was used to assist with enhancing the frontend UI/UX of Eventify. It helped refine the visual presentation of the existing pages, including layout, spacing, typography, event presentation, and the overall customer and admin experience.

The frontend enhancements focused on improving the interface while preserving existing functionality, routes, API integration, and business workflows.

**GSAP (GreenSock Animation Platform)** was used as the UI animation library to add motion and animation effects to the frontend. GSAP is a project dependency used for frontend animation; it is not an AI tool.

### AI usage reflection

ChatGPT helped with test-case preparation and review, while Antigravity assisted with frontend UI enhancement. These tools supported the development workflow by helping explore test scenarios and visual improvements. Their suggestions were reviewed and adapted to the actual project requirements. The final implementation decisions and responsibility for the project remain with the developer.

## Project Structure

The repository is organized into separate frontend and backend applications:

```text
event-ticket-booking/
├── backend/             # Django and Django REST Framework application
├── frontend/            # React application
├── .env.example         # Example local environment configuration
├── docker-compose.yml   # PostgreSQL and Redis services
└── README.md
```

## Future Enhancements

The current version of Eventify provides the core functionality for event discovery, ticket booking, customer account management, and event administration. The following enhancements can be considered for future development to improve the platform's functionality, scalability, security, and overall user experience.

### 1. Advanced Ticket Reservation and Seat Management

- Implement **Temporary Seat Reservation** to hold selected seats while customers complete the booking process.
- Introduce a **Seat Locking Mechanism** to prevent multiple users from booking the same seat simultaneously.
- Implement **Reservation Timeout** to automatically release seats when a booking is not completed within a specified time.
- Use **Distributed Locking** to coordinate reservation operations across multiple application instances.
- Implement **Optimistic and Pessimistic Locking** to prevent race conditions and maintain ticket inventory consistency.
- Use **Redis Sorted Sets** to track reservation expiration times and efficiently identify expired reservations.
- Add an interactive seat-selection interface with real-time seat availability updates.

### 2. Payment Integration

- Integrate payment gateways such as Razorpay, Stripe, or PayPal.
- Support multiple payment methods.
- Implement payment verification and transaction tracking.
- Handle successful, failed, and pending payment transactions.
- Generate downloadable booking invoices and tickets.
- Automatically expire unpaid bookings after a defined time.

### 3. User and Account Management

- Implement email verification during registration.
- Add forgot-password and password-reset functionality.
- Introduce role-based access control for customers, administrators, and staff.
- Allow users to update profile information and change passwords.
- Add account deactivation and deletion functionality.
- Provide administrators with user management tools, including role assignment and account restrictions.
- Maintain user activity logs and account audit history.

### 4. Notifications and Communication

- Send booking confirmation emails and payment receipts.
- Notify customers about event updates, cancellations, and schedule changes.
- Add reservation-expiration reminders.
- Implement in-app notifications.
- Integrate SMS and WhatsApp notifications.

### 5. Admin Dashboard Improvements

- Add advanced booking and revenue analytics.
- Display event performance and ticket sales statistics.
- Introduce advanced filters for customers, events, and bookings.
- Support exporting booking and sales reports in CSV and PDF formats.
- Maintain audit logs for administrative activities.
- Add bulk event and ticket management functionality.

### 6. Event Discovery Improvements

- Implement personalized event recommendations based on user interests and booking history.
- Add advanced event search and category-based filtering.
- Introduce event bookmarking and wishlist functionality.
- Add event reviews and ratings.
- Implement location-based event discovery.
- Add featured and trending event sections.

### 7. Performance, Scalability, and Security

- Introduce background task processing using Celery and Redis.
- Implement API rate limiting and enhanced request validation.
- Add caching for frequently accessed event data.
- Optimize database queries and indexing.
- Improve application logging, monitoring, and error tracking.
- Add automated integration and concurrency tests.
- Implement CI/CD pipelines for automated testing and deployment.
- Deploy the application using production-ready infrastructure.

These enhancements are planned ideas for future versions of Eventify and aim to make the platform more scalable, secure, reliable, and user-friendly.


## Developer

**Prakash Suthar**

<table>
<td align="center">
	<a href="https://github.com/Prakash0405"><img src="https://avatars.githubusercontent.com/u/102889921?v=4" width="100px;" alt="prakash suthar Image"/><br>
	<sub><b>Prakash Suthar</b></sub></a><br/>
	<sub><b>Web Dev</b></sub><br/>
</td>
</table>
