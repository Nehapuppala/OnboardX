# OnboardX

OnboardX is an employee onboarding app built with the MERN stack. New joiners often have to follow tasks and documents across emails and spreadsheets, and HR has no single place to see who has finished what. OnboardX puts each person's checklist, documents and progress in one place.

![Employee page as seen by HR](docs/screenshots/employee-detail.png)

## Features

**HR can**

- See how many employees have finished, which documents need review, and how many tasks are overdue
- Add, edit and delete employees, search them, and filter by progress
- Give a new employee a starter checklist of 4 tasks and 3 documents
- Add and delete tasks, with optional details and due dates
- Request documents, download them, and approve or reject them with a reason

**Employees can**

- See their own tasks, documents and progress
- Mark tasks as done
- Upload documents, and replace a rejected one after reading HR's reason
- Create an account and change their password

### Main workflow

1. HR adds an employee and shares the temporary password.
2. The employee logs in, completes tasks and uploads documents.
3. HR reviews each document. A rejected document goes back to the employee with a reason.
4. Progress reaches 100% when every task is done and every document is approved.

## Screenshots

| HR dashboard | Employee list |
|---|---|
| ![HR dashboard](docs/screenshots/dashboard.png) | ![Employee list](docs/screenshots/employees.png) |

**Employee's own page**

![Employee checklist](docs/screenshots/my-onboarding.png)

## Technologies

| Part | Technology |
|---|---|
| Database | MongoDB Atlas, Mongoose 9 |
| Backend | Node.js, Express 5, Multer for uploads |
| Frontend | React 19, React Router, Vite |
| Authentication | JSON Web Tokens, bcryptjs |
| Testing | Node.js test runner, Supertest |

## Architecture

```
React app  ->  Express routes  ->  middleware  ->  controllers  ->  Mongoose  ->  MongoDB
(client)                           login, role                  \
                                   and upload checks             ->  uploads folder
```

```
server/
  src/
    server.js        checks settings, connects to MongoDB, starts the server
    app.js           Express app and routes
    config/          database connection, required settings, starter checklist
    routes/          which URL runs which controller, and who may use it
    middleware/      login and role checks, login limit, file uploads, error responses
    controllers/     what each request does
    models/          User, Task and Document
    utils/           validation, progress and error helpers
    scripts/         creates an HR account
  tests/             API tests
client/
  src/
    App.jsx          pages for each role
    AuthContext.jsx  who is logged in
    api.js           all requests to the server
    hooks/           loading data, and running saves and uploads
    pages/           one file per page
    components/      shared parts of pages
```

**Design choices**

- HR and employees share one `User` model with a `role`, because both log in the same way.
- Tasks and documents are separate collections that point to their employee.
- The API checks the role and the owner on every request. The frontend also hides pages, but only for convenience.
- All errors go through one handler, so every error response has the same format.

## Setup

You need [Node.js](https://nodejs.org) (developed with version 25) and a MongoDB database, such as a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster. In Atlas, add your IP address under **Network Access**.

1. Clone this repository, then install both parts:
   ```
   cd server
   npm install
   cd ../client
   npm install
   ```
2. Copy `server/.env.example` to `server/.env` and fill it in:

   | Setting | Required | Purpose |
   |---|---|---|
   | `MONGO_URI` | Yes | MongoDB connection string, including the database name |
   | `JWT_SECRET` | Yes | Long random string used to sign tokens |
   | `CLIENT_URL` | Yes | Address of the frontend, `http://localhost:5173` |
   | `HR_NAME`, `HR_EMAIL`, `HR_PASSWORD` | For step 3 | Details of the HR account to create |
   | `PORT` | No | Server port (default 5000) |
   | `JWT_EXPIRES_IN` | No | How long a login lasts (default `7d`) |
   | `DNS_SERVERS` | No | DNS servers to use if the Atlas address cannot be found |

3. Create an HR account. This is done from the command line because nobody can register as HR in the app.
   ```
   cd server
   npm run create-hr
   ```

## Run

Use two terminals:

```
cd server
npm run dev
```

```
cd client
npm run dev
```

Open <http://localhost:5173> and log in with the HR account.

### Troubleshooting

- **`querySrv ECONNREFUSED`**: Node is using a DNS server that does not answer. Set `DNS_SERVERS=1.1.1.1,8.8.8.8` in `.env`.
- **`bad auth : authentication failed`**: check the database user's password, and remove the `<` and `>` from the Atlas template.

## API

Every route except health, register and login needs an `Authorization: Bearer <token>` header.

| Method | Route | Who | Purpose |
|---|---|---|---|
| GET | `/api/health` | Anyone | Check that the API is running |
| POST | `/api/auth/register` | Anyone | Create an employee account |
| POST | `/api/auth/login` | Anyone | Log in |
| GET | `/api/auth/me` | Logged in | Current user |
| PATCH | `/api/auth/password` | Logged in | Change password |
| GET | `/api/dashboard` | HR | Counts and documents to review |
| GET, POST | `/api/employees` | HR | List or add employees |
| GET, PUT, DELETE | `/api/employees/:id` | HR | View, edit or delete an employee |
| POST | `/api/employees/:id/tasks` | HR | Add a task |
| POST | `/api/employees/:id/documents` | HR | Request a document |
| DELETE | `/api/tasks/:id` | HR | Delete a task |
| PATCH | `/api/documents/:id/review` | HR | Approve or reject a document |
| DELETE | `/api/documents/:id` | HR | Delete a document and its file |
| GET | `/api/onboarding` | Employee | Own tasks, documents and progress |
| PATCH | `/api/tasks/:id` | Employee | Mark own task as done or not done |
| POST | `/api/documents/:id/file` | Employee | Upload own document |
| GET | `/api/documents/:id/file` | Owner or HR | Download a document |

Errors are returned as `{ "message": "..." }` with status 400 (invalid input), 401 (not logged in), 403 (wrong role), 404 (not found), 409 (conflicts with existing data) or 429 (too many login attempts).

## Testing

```
cd server
npm test
```

The 16 API tests use the cluster in `MONGO_URI`, but in temporary databases that are deleted afterwards. They cover login, the login limit, role restrictions, access to other people's data, employee management, tasks, the document review workflow, upload limits and bad input.

The main HR and employee workflows were also run in Microsoft Edge with a browser script, including a check for sideways scrolling at phone width. That script is not part of this repository.

## AI development experience

Two AI tools were used. Code0 wrote the first versions of the three features described below. Claude Code reviewed, tested and fixed them, and wrote the server setup, the remaining API, the React frontend, the tests and this README.

**Verification:** I tested the running app myself, in addition to the automated tests and the browser checks done with Claude Code. The problems found in Code0's output, and how they were fixed, are listed under each task.

### Code0 task 1: User model, register and login

- **Asked for:** a Mongoose `User` model with hashed passwords and roles, plus register and login APIs that return a JWT.
- **Code0 produced:** the model, both routes, the validation checks, and a design that keeps passwords out of query results.
- **Testing found:**
  - Every valid registration failed with `next is not a function`, because the password hook used the `next()` callback, which Mongoose 9 does not pass to hooks.
  - The register route accepted a `role` from the request, so anyone could have signed up as HR.
  - A missing body or non-text values caused 500 errors instead of 400.
- **Changes made:** the hook now relies on its async function, `role` is ignored when registering, and input types are checked. The routes were also connected to the existing Express app in place of the separate `index.js` that Code0 created.
- **Outcome:** register and login work, and the problems above are covered by the automated tests. The code was later split into a controller, routes and shared validation.

### Code0 task 2: Limit on login attempts

- **Asked for:** a limit on repeated `POST /api/auth/login` attempts that returns status 429 with a JSON message.
- **Code0 produced:** a small limiter with no new package. It allows 5 attempts in 15 minutes, sends a `Retry-After` header, and clears the count after a successful login.
- **Review found:**
  - Attempts were counted by network address only, and any successful login cleared the count. Someone could keep guessing a password by logging in to their own account in between.
  - People sharing an office network would have been locked out together.
  - Old records were never removed from memory.
- **Changes made:** attempts are now counted for each email from each address, and expired records are removed. The limiter was moved to its own file in `middleware`.
- **Outcome:** two new API tests cover blocking and clearing the count. In the browser, the sixth failed attempt shows the message.

### Code0 task 3: Filter employees by progress

- **Asked for:** All, In progress and Finished filters on the employee list, without breaking the search.
- **Code0 produced:** the filter buttons, the filtering logic and matching styles, using the app's existing colours.
- **Testing found:** the filter and search worked together correctly. Screen readers could not tell which filter was selected, and the empty message mentioned only the search.
- **Changes made:** added `aria-pressed` to the buttons and updated the message.
- **Outcome:** checked in the browser with sample employees, with the filter and search used separately and together, and at phone width. Employees with nothing assigned appear under In progress.

## Known limitations

- Uploaded files are stored on the server's disk, so a host that clears its disk would lose them.
- File types are checked by the type the browser reports, not by the file's contents.
- The login limit is kept in memory, so it resets when the server restarts. It does not stop someone trying one password on many emails.
- Passwords cannot be reset by email.
- Changing a password does not log out other devices. Their logins last until the token expires.
- The login token is kept in the browser's local storage, which a script injected into the page could read.
- The employee list loads everyone at once, so a very large company would need paging.
- The frontend has no automated tests in this repository.
