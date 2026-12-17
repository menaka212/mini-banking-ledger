# LedgerFlow – Full-Stack Banking Application

LedgerFlow is a full-stack banking application designed to manage essential banking operations through a secure and user-friendly interface. It provides features such as user authentication, bank account management, deposits, withdrawals, fund transfers, and transaction history.

The application is built using Spring Boot, React, TypeScript, and PostgreSQL, with JWT-based authentication and a responsive dashboard.

## Features

### Authentication and Security
- User registration and login.
- JWT-based authentication.
- Password encryption using BCrypt.
- Protected API endpoints.
- User-specific account access.

### Account Management
- Create bank accounts.
- View all accounts associated with the authenticated user.
- Retrieve individual account details.
- Maintain account balances.

### Banking Transactions
- Deposit money into an account.
- Withdraw money from an account.
- Transfer money between bank accounts.
- Validate transaction amounts and available balances.
- View transaction history.

### Dashboard and User Interface
- Responsive banking dashboard.
- Account and transaction summaries.
- Transaction search and filtering.
- Light and dark theme support.
- Account, card, settings, and support pages.

### API Documentation
- RESTful API architecture.
- Swagger UI integration.
- OpenAPI endpoint documentation.
## Screenshots

The following screenshots showcase the LedgerFlow user interface and its main features.

### Dashboard
![LedgerFlow Dashboard](docs/screenshots/dashboard.png)

### Accounts
![Accounts Page](docs/screenshots/accounts.png)


### Transactions
![Transactions Page](docs/screenshots/transactions.png)

### Money Transfer
![Transfer Page](docs/screenshots/transfer.png)

### Deposit and Withdrawal
![Deposit Page](docs/screenshots/deposit.png)
![Withdraw Page](docs/screenshots/withdraw.png)

## Cards
![Cards Page](docs/screenshots/cards.png)

### Dark Mode
![LedgerFlow Dark Mode](docs/screenshots/dark-mode.png)

## Technology Stack

| Category | Technology |
|---|---|
| Backend | Java 21 |
| Framework | Spring Boot 4.2.0 |
| Frontend | React 19 |
| Language | TypeScript |
| Build Tool | Vite |
| Routing | React Router |
| Database | PostgreSQL |
| ORM | Spring Data JPA / Hibernate |
| Security | Spring Security |
| Authentication | JWT |
| Password Encryption | BCrypt |
| Database Migration | Flyway |
| API Documentation | Springdoc OpenAPI |
| Backend Build | Maven |
| Icons | Lucide React |

## Project Architecture

```text
mini-banking-ledger/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       │   ├── common/
│       │   ├── dashboard/
│       │   └── layout/
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       │   ├── auth/
│       │   ├── dashboard/
│       │   └── transactions/
│       ├── services/
│       ├── types/
│       └── utils/
│
├── src/
│   ├── main/
│   │   ├── java/com/banking/
│   │   │   ├── config/
│   │   │   ├── controller/
│   │   │   ├── dto/
│   │   │   ├── entity/
│   │   │   ├── enums/
│   │   │   ├── exception/
│   │   │   ├── repository/
│   │   │   ├── security/
│   │   │   └── service/
│   │   │
│   │   └── resources/
│   │       ├── db/migration/
│   │       ├── static/
│   │       └── templates/
│   │
│   └── test/
│       ├── java/com/banking/
│       └── resources/
│
├── .mvn/
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```

## Prerequisites

Make sure the following tools are installed:

- Java Development Kit (JDK) 21
- Node.js and npm
- PostgreSQL
- Git
- Maven (optional, as Maven Wrapper is included)

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/menaka212/mini-banking-ledger.git
```

Navigate into the project:

```bash
cd mini-banking-ledger
```

### 2. Database Configuration

Create a PostgreSQL database:

```sql
CREATE DATABASE banking_db;
```

The backend uses environment variables for database configuration.

Default database URL:

```text
jdbc:postgresql://localhost:5432/banking_db
```

### 3. Configure Environment Variables

Set the following environment variables before starting the backend:

| Variable | Description |
|---|---|
| DB_URL | PostgreSQL database URL |
| DB_USERNAME | PostgreSQL username |
| DB_PASSWORD | PostgreSQL password |
| JWT_SECRET | Secret key used for JWT signing |
| JWT_EXPIRATION | JWT expiration time in milliseconds |

Example using PowerShell:

```powershell
$env:DB_URL="jdbc:postgresql://localhost:5432/banking_db"
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="your_database_password"
$env:JWT_SECRET="replace-with-a-long-random-secret-key"
$env:JWT_EXPIRATION="86400000"
```

Use a strong, randomly generated JWT secret and keep all credentials private. Never commit actual secrets to GitHub.

Flyway manages database migrations, while Hibernate validates the database schema.

### 4. Run the Backend

From the project root:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend starts at:

```text
http://localhost:8080
```

### 5. Run the Frontend

Open another terminal:

```powershell
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

## REST API Endpoints

All API endpoints use the `/api` base path.

### Authentication

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Not required |
| POST | `/api/auth/login` | Authenticate a user | Not required |

### Account Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/accounts` | Create a bank account |
| GET | `/api/accounts` | Retrieve all user accounts |
| GET | `/api/accounts/{accountId}` | Retrieve an account by ID |

### Banking Transactions

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/accounts/{accountId}/deposit` | Deposit money |
| POST | `/api/accounts/{accountId}/withdraw` | Withdraw money |
| POST | `/api/accounts/{accountId}/transfer` | Transfer money |
| GET | `/api/accounts/{accountId}/transactions` | Retrieve transaction history |

Protected endpoints require a valid JWT access token.

### Swagger API Documentation

After starting the backend, access Swagger UI at:

```text
http://localhost:8080/swagger-ui/index.html
```

Use Swagger UI to explore and test the available API endpoints.

## Testing

### Backend Tests

Run the backend test suite from the project root:

```powershell
.\mvnw.cmd test
```

### Frontend Build

Navigate into the frontend directory:

```bash
cd frontend
```

Run the production build:

```bash
npm run build
```

Run ESLint:

```bash
npm run lint
```

## Security Considerations

- JWT-based authentication for protected endpoints.
- Password hashing using BCrypt.
- Spring Security for request authorization.
- Environment variables for sensitive configuration.
- Validation of incoming API requests.
- Account ownership checks for user-specific operations.

## Future Enhancements

Potential improvements include:

- Integration with a real payment gateway.
- Email and SMS transaction notifications.
- Downloadable account statements.
- Advanced transaction analytics.
- Additional automated integration and end-to-end tests.

## Author

**Menaka M**

GitHub: [menaka212](https://github.com/menaka212)

---

*LedgerFlow – A full-stack banking application built to explore secure backend development, REST API design, database management, and modern frontend development.*
