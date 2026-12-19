## Developer

**Sarayu Ravuri**

# RoomSync

RoomSync is a full-stack MERN application designed to simplify
shared living by helping roommates manage household expenses,
financial settlements, chores and grocery lists through a
centralized platform.

## Problem Statement

People living in shared accommodation often face difficulties
tracking shared expenses, dividing bills fairly, assigning
household responsibilities and coordinating grocery purchases.

RoomSync addresses these challenges by providing a collaborative
platform that improves financial transparency, organization
and household coordination.

## Features

### Authentication and Authorization
- User registration and login
- JWT-based authentication
- Password hashing using bcrypt
- Protected API endpoints
- Persistent login sessions and logout

### Household Management
- Create and join households
- Unique household invitation codes
- Support for multiple households
- View household members
- Switch between households
- Household-level data isolation

### Expense Management
- Add, view, edit and delete expenses
- Select payers and participating roommates
- Automatic equal expense splitting
- Accurate expense share preview
- Integer-based currency calculations
- Search and category-based filtering

### Balances and Settlements
- Automatic outstanding balance calculation
- Greedy debt simplification algorithm
- Suggested repayments between roommates
- Settlement amount validation
- Manual payment recording
- Payment history

### Chore Management
- Create and assign household chores
- Set deadlines and priority levels
- Update chore completion status
- Overdue chore indicators
- Filter chores by status
- View personally assigned chores

### Grocery Management
- Shared grocery checklist
- Add and delete grocery items
- Specify item quantities
- Mark items as purchased
- Filter pending and purchased items
- Shopping progress visualization

### Dashboard and Analytics
- Monthly household expenses
- Individual outstanding balances
- Category-wise expense distribution
- Recent expense history
- Upcoming household chores
- Pending grocery count
- Household chore completion percentage

## Technology Stack

| Technology | Purpose |
|---|---|
| MongoDB Atlas | Cloud database |
| Express.js | Backend REST APIs |
| React.js | Frontend development |
| Node.js | Backend runtime |
| Mongoose | MongoDB object data modelling |
| Vite | Frontend build tool |
| Axios | API communication |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Express Validator | Input validation |
| Helmet | HTTP security headers |
| Express Rate Limit | Authentication rate limiting |
| Recharts | Data visualization |
| Lucide React | Interface icons |
| CSS | Responsive UI styling |
| Node.js Test Runner | Automated testing |
| Code0 | AI-assisted development |
| Git and GitHub | Version control |

## Application Architecture

RoomSync follows a client-server architecture with separate
frontend and backend applications.

```mermaid
flowchart TD
    A[React Frontend] -->|HTTP / JSON| B[Express REST API]
    B --> C[JWT Authentication]
    C --> D[Household Authorization]
    D --> E[Application Routes]
    E --> F[Validation and Business Logic]
    F --> G[Mongoose ODM]
    G --> H[(MongoDB Atlas)]
```

The frontend communicates with Express REST APIs through Axios.
Authentication middleware verifies user identity, while household
authorization ensures that users can access only households
they belong to.

Reusable utility functions handle currency conversion,
expense splitting, balance calculation and repayment suggestions.

## Project Structure

```text
RoomSync/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── package.json
│   └── .env.example
│
├── server/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── tests/
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── screenshots/
├── CODE0_LOG.md
├── .gitignore
└── README.md
```

## Database Design

RoomSync uses six MongoDB collections.

| Collection | Description |
|---|---|
| Users | User accounts and hashed passwords |
| Households | Household information and member references |
| Expenses | Expense details, payers and individual shares |
| Settlements | Repayments recorded between members |
| Chores | Assigned household tasks and their statuses |
| Groceries | Shared grocery items and purchase statuses |

MongoDB ObjectId references connect application records
to their corresponding users and households.

## Core Algorithms

### 1. Integer-Based Expense Splitting

Monetary values are stored as integer paise to avoid
floating-point currency calculation errors.

An expense is divided equally among selected participants.
Any remaining paise are distributed among participants,
ensuring that the individual shares add up exactly to
the original amount.

Example: ₹100 divided among three roommates.

| Member | Share |
|---|---:|
| Member A | ₹33.34 |
| Member B | ₹33.33 |
| Member C | ₹33.33 |
| Total | ₹100.00 |

### 2. Balance Calculation

A member's outstanding balance is calculated using:

Net Balance = Expenses Paid - Expense Shares
              + Settlements Paid - Settlements Received

- Positive balance: Money to receive.
- Negative balance: Money owed.
- Zero balance: Fully settled.

### 3. Debt Simplification

A greedy algorithm matches debtors with creditors and
generates repayment suggestions.

For example, if Member A is owed ₹500, Member B owes
₹300 and Member C owes ₹200:

- Member B pays Member A ₹300.
- Member C pays Member A ₹200.

The resulting balances become zero.

The algorithm produces valid repayment suggestions but
does not guarantee the globally minimum transaction count.

## REST API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a user |
| POST | /api/auth/login | Authenticate a user |
| GET | /api/auth/me | Retrieve current user |

### Households

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/households | Create household |
| POST | /api/households/join | Join household |
| GET | /api/households | List user households |
| GET | /api/households/:householdId | Retrieve household details |

### Household Modules

The following endpoints are relative to
`/api/households/:householdId`.

| Method | Endpoint | Description |
|---|---|---|
| GET | /dashboard | Retrieve dashboard analytics |
| GET | /expenses | Retrieve expenses |
| POST | /expenses | Create expense |
| PUT | /expenses/:id | Update expense |
| DELETE | /expenses/:id | Delete expense |
| GET | /balances | Retrieve balances and repayment suggestions |
| GET | /settlements | Retrieve payment history |
| POST | /settlements | Record repayment |
| DELETE | /settlements/:id | Delete repayment |
| GET | /chores | Retrieve chores |
| POST | /chores | Create chore |
| PATCH | /chores/:id | Update chore status |
| DELETE | /chores/:id | Delete chore |
| GET | /groceries | Retrieve grocery items |
| POST | /groceries | Add grocery item |
| PATCH | /groceries/:id | Update purchase status |
| DELETE | /groceries/:id | Delete grocery item |

## Installation and Setup

### Prerequisites

- Node.js 22
- npm
- MongoDB Atlas account or local MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Sarayu-Ravuri/RoomSync.git
cd RoomSync
```

### 2. Configure the Backend

```bash
cd server
npm ci
```

Create a `.env` file inside the server directory
using `.env.example` as a reference.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://127.0.0.1:5173
```

Generate a secure JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Start the backend:

```bash
npm run dev
```

Backend URL:

http://localhost:5000

Health check:

http://localhost:5000/api/health

### 3. Configure the Frontend

Open a separate terminal from the project root.

```bash
cd client
npm ci
npm run dev -- --host 127.0.0.1
```

Open the application:

http://127.0.0.1:5173

The frontend uses `http://localhost:5000/api` as its
default API URL. An alternative URL can be configured
through the `VITE_API_URL` environment variable.

## Using RoomSync

1. Register a new account.
2. Create a household or join an existing household
   using an invitation code.
3. Share the invitation code with roommates.
4. Add household expenses and select participants.
5. View outstanding balances and record repayments.
6. Assign chores and update their completion status.
7. Manage shared grocery requirements.
8. View household statistics through the dashboard.

## Testing

RoomSync uses the Node.js built-in test runner for
automated unit testing.

Run tests:

```bash
cd server
npm test
```

### Automated Test Results

| Test Case | Result |
|---|---|
| Rupees to paise conversion | Passed |
| Invalid currency rejection | Passed |
| Equal expense splitting | Passed |
| Balance calculation | Passed |
| Settlement balance calculation | Passed |
| Suggested payment generation | Passed |

**Total: 6 tests passed, 0 failed.**

Manual workflow testing covers authentication, household
management, expense operations, settlements, chore status
updates and grocery management.

## Screenshots

### Login

![Login](screenshots/login.png)

![Login](screenshots/register.png)

### Household Setup

![Household Setup](screenshots/household.png)

### Dashboard

![Dashboard](screenshots/dashboard.png)

![Dashboard](screenshots/dashboard1.png)

### Expenses

![Expenses](screenshots/expenses.png)

### Balances and Settlements

![Settlements](screenshots/settlements.png)

![Settlements](screenshots/settlements1.png)

### Chore Management

![Chores](screenshots/chores.png)

### Grocery Management

![Groceries](screenshots/groceries.png)

![Groceries](screenshots/groceries1.png)

### Household Members

![Members](screenshots/members.png)

### Automated Test Results

![Test Results](screenshots/tests.png)

## AI Development Experience - Code0

The Code0 VS Code extension was used throughout development
to assist with code review, debugging, architecture evaluation
and validation improvements.

OpenRouter was selected as the underlying AI provider.

AI-generated recommendations were independently evaluated
before implementation rather than accepted automatically.

### Activity 1: Backend Configuration Review

**Objective:** Review MongoDB connectivity, Express server
initialization and error handling.

**Code0 assistance:**
- Suggested connection timeouts and connection event listeners.
- Recommended security middleware and improved CORS configuration.
- Suggested database-aware health checks and centralized
  error handling.

**Independent verification:**
Reviewed the proposed implementation, retained the required
Mongoose import and verified the database connection and
health endpoint.

**Outcome:** Improved backend configuration, error handling
and request security.

### Activity 2: Authentication and Authorization Review

**Objective:** Evaluate JWT authentication, password hashing,
input validation and household authorization.

**Code0 assistance:**
Reviewed authentication middleware, login and registration
routes, household access control and rate limiting.

**Independent verification:**
Identified that Code0 incorrectly described stored bcrypt
password hashes as plaintext passwords. Its recommendation
to remove explicit password-hash retrieval was rejected
because bcrypt.compare requires the stored hash.

The minimal JWT payload and existing centralized error
handling were retained.

**Outcome:** Authentication architecture retained after
independent evaluation.

### Activity 3: Expense Splitting and Settlement Logic Review

**Objective:** Review currency conversion, equal expense
splitting, balance calculation and repayment suggestions.

**Code0 assistance:**
Identified missing settlement validation, unnecessary split
recomputation during expense editing and indexing opportunities.

**Independent verification:**
Verified the mathematical logic and identified that the
greedy repayment algorithm does not guarantee a globally
optimal transaction count.

Executed six automated unit tests independently.
All six tests passed.

**Outcome:**
- Added settlement amount validation.
- Preserved existing expense splits during unrelated edits.
- Added a compound MongoDB index.
- Introduced automated unit testing.

### Activity 4: React Frontend Review

**Objective:** Review React components, reusable hooks,
Axios integration, validation and state management.

**Code0 assistance:**
Suggested improvements to client-side validation,
variable naming and mobile input usability.

**Independent verification:**
Reviewed the existing mutation-locking mechanism and confirmed
that it was scoped to each custom hook instance.

Identified that grocery quantity validation and editable
payer selection were already implemented.

Automatic retries for write operations were deferred to
avoid potential duplicate records.

**Outcome:**
- Improved settlement amount validation.
- Removed grocery variable shadowing.
- Improved mobile expense input usability.
- Retained the existing reusable component architecture.

Detailed development activities are documented in
[CODE0_LOG.md](CODE0_LOG.md).

## Error Handling and Security

- JWT verification for protected API endpoints.
- Household-level authorization.
- Password hashing using bcrypt.
- Request validation on the backend.
- Authentication rate limiting.
- HTTP security headers using Helmet.
- CORS origin validation.
- Centralized API error handling.
- Duplicate submission prevention in React.
- Environment-based configuration.
- Server-side validation of settlement amounts.

## Known Limitations

- The application records payments manually and does not
  perform actual financial transactions.
- Currency support is limited to INR.
- Real-time synchronization is not currently implemented.
- Concurrent settlement requests are not protected by
  multi-document transaction coordination.
- The greedy debt simplification algorithm does not guarantee
  the minimum possible number of repayments.
- JWT tokens are stored in browser localStorage.
- Monthly expense statistics use UTC dates.
- Chores support status updates but not full editing.
- The local development setup uses an older Vite version
  due to Windows Application Control compatibility issues.
  Dependencies should be updated and audited before
  production deployment.

## Future Enhancements

- Custom and percentage-based expense splitting
- Recurring expense management
- Real-time household notifications
- Automatic chore reminders
- Grocery-to-expense integration
- Transaction-safe settlement handling
- Multi-currency support



