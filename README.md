# BugTrack – Software Bug Tracking and Management System

BugTrack is a full-stack web application built with **Spring Boot**, **Spring Data JPA**, **Hibernate**, **MySQL**, and **HTML/CSS/JavaScript** for logging, tracking, filtering, and managing software defects through a RESTful API and an interactive single-page dashboard.

---

## Project Objectives

- Provide a centralized system to report, assign, track, and resolve software defects.
- Expose a clean, RESTful backend API with Bean Validation and persistent storage in MySQL.
- Deliver a responsive, zero-framework frontend dashboard for real-time defect visibility and CRUD operations.
- Demonstrate layered Spring Boot architecture (`Controller` → `Service` → `Repository` → `Entity`) and environment-based secret management.

---

## Implemented Features

- **Bug Reporting (Create):** Modal form to log defects with title, description, reporter, optional assignee, severity, and priority; new bugs are automatically initialized with `OPEN` status.
- **Defect Listing & Inspection (Read):** Tabular dashboard view displaying formatted bug IDs (`BUG-001`), issue title/description, reporter, assignee, severity, priority, and status badges.
- **Bug Updating & Workflow Progression (Update):** Edit modal pre-populated via `GET /api/bugs/{id}` allowing updates to all defect details and status transitions (`OPEN`, `IN_PROGRESS`, `FIXED`, `CLOSED`).
- **Bug Removal (Delete):** Confirmation-prompted deletion via `DELETE /api/bugs/{id}` with automatic dashboard and statistics refresh.
- **Live Search & Filtering:** Real-time title search and status/priority dropdown filtering in the UI, backed by dedicated REST endpoints for status, priority, and keyword queries.
- **Dashboard Statistics:** Live summary cards tracking **Total**, **Open**, **In Progress**, **Fixed**, and **Closed** defect counts via `/api/bugs/stats`.
- **Server-Side Input Validation:** Jakarta Bean Validation (`@NotBlank`, `@Size`, `@Pattern`) on the `Bug` entity enforced at controller endpoints (`@Valid`).
- **Automatic Timestamps:** JPA `@PrePersist` and `@PreUpdate` lifecycle callbacks managing `createdAt` and `updatedAt` timestamps.

---

## Technology Stack

| Layer | Technology |
|---|---|
| **Language** | Java (JDK 26.0.1 runtime, Java 21 compilation target) |
| **Backend Framework** | Spring Boot 4.0.10 (Spring Web MVC, Spring Data JPA, Validation) |
| **ORM** | Hibernate |
| **Database** | MySQL 8.0.46 (`bugtrack_db`) |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript (Fetch API) |
| **Build Tool** | Maven Wrapper (`mvnw` / `mvnw.cmd`) |
| **Embedded Server** | Apache Tomcat (port `8080`) |
| **Version Control** | Git & GitHub |

---

## System Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend (Browser - Static Assets)"]
        UI["index.html + style.css"]
        JS["script.js (Fetch API)"]
        UI <--> JS
    end

    subgraph Server["Spring Boot Application (Tomcat :8080)"]
        Ctrl["BugController\n(@RestController /api/bugs)"]
        Svc["BugService\n(Business Logic & Stats)"]
        Repo["BugRepository\n(Spring Data JPA)"]
        Entity["Bug Entity\n(Hibernate + Validation)"]
        Ctrl --> Svc --> Repo --> Entity
    end

    subgraph DB["Persistence"]
        MySQL[("MySQL 8\nbugtrack_db.bugs")]
    end

    JS -- "HTTP / JSON (REST API)" --> Ctrl
    Entity -- "JDBC / JPA" --> MySQL
```

---

## Project Folder Structure

```text
bug-track/
├── .mvn/
│   └── wrapper/
│       └── maven-wrapper.properties
├── src/
│   ├── main/
│   │   ├── java/com/bugtrack/
│   │   │   ├── BugtrackApplication.java
│   │   │   ├── controller/
│   │   │   │   └── BugController.java
│   │   │   ├── entity/
│   │   │   │   └── Bug.java
│   │   │   ├── repository/
│   │   │   │   └── BugRepository.java
│   │   │   └── service/
│   │   │       └── BugService.java
│   │   └── resources/
│   │       ├── application.properties
│   │       └── static/
│   │           ├── index.html
│   │           ├── script.js
│   │           └── style.css
│   └── test/
│       └── java/com/bugtrack/
│           └── BugtrackApplicationTests.java
├── .gitattributes
├── .gitignore
├── mvnw
├── mvnw.cmd
├── pom.xml
└── README.md
```

---

## REST API Endpoints

Base path: `/api/bugs`

| Method | Endpoint | Description | Request Body / Params | Success Status |
|---|---|---|---|---|
| `POST` | `/api/bugs` | Create a new bug (status forced to `OPEN`) | JSON `Bug` object (`@Valid`) | `201 Created` |
| `GET` | `/api/bugs` | Retrieve all bugs | — | `200 OK` |
| `GET` | `/api/bugs/{id}` | Retrieve a single bug by ID | Path param `id` | `200 OK` |
| `PUT` | `/api/bugs/{id}` | Update an existing bug by ID | Path param `id`, JSON `Bug` (`@Valid`) | `200 OK` |
| `DELETE` | `/api/bugs/{id}` | Delete a bug by ID | Path param `id` | `204 No Content` |
| `GET` | `/api/bugs/status/{status}` | Filter bugs by status | Path param `status` | `200 OK` |
| `GET` | `/api/bugs/priority/{priority}` | Filter bugs by priority | Path param `priority` | `200 OK` |
| `GET` | `/api/bugs/search` | Search bugs by title (case-insensitive) | Query param `keyword` | `200 OK` |
| `GET` | `/api/bugs/stats` | Get dashboard bug counts (`total`, `open`, `inProgress`, `fixed`, `closed`) | — | `200 OK` |

---

## Database Configuration

BugTrack uses **MySQL** (`bugtrack_db`) with Hibernate automatic schema management (`spring.jpa.hibernate.ddl-auto=update`), generating and maintaining the `bugs` table mapped from `com.bugtrack.entity.Bug`.

1. Ensure MySQL 8 is running on `localhost:3306`.
2. Create the database if it does not already exist:
   ```sql
   CREATE DATABASE IF NOT EXISTS bugtrack_db;
   ```
3. Configuration in `src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/bugtrack_db
   spring.datasource.username=root
   spring.datasource.password=${DB_PASSWORD}
   spring.jpa.hibernate.ddl-auto=update
   ```

---

## Environment Variable Configuration (`DB_PASSWORD`)

Database credentials are **not** hardcoded in source files. Set `DB_PASSWORD` in your environment before starting the application:

### Windows (PowerShell)
```powershell
$env:DB_PASSWORD="your_mysql_password"
```

### Windows (Command Prompt)
```cmd
set DB_PASSWORD=your_mysql_password
```

### Linux / macOS (Bash/Zsh)
```bash
export DB_PASSWORD="your_mysql_password"
```

---

## Installation and Execution Instructions

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd bug-track
   ```
2. **Create the MySQL database** (`bugtrack_db`) and set the `DB_PASSWORD` environment variable as shown above.
3. **Run the application using the Maven Wrapper:**
   - **Windows:**
     ```cmd
     mvnw.cmd spring-boot:run
     ```
   - **Linux / macOS:**
     ```bash
     ./mvnw spring-boot:run
     ```
4. **Access the application:**
   Open `http://localhost:8080` in your browser.

---

## Bug Status Workflow

```mermaid
stateDiagram-v2
    [*] --> OPEN : Bug Reported (POST /api/bugs)
    OPEN --> IN_PROGRESS : Assigned / Investigation Started
    IN_PROGRESS --> FIXED : Fix Implemented
    FIXED --> CLOSED : Verified & Closed
    IN_PROGRESS --> OPEN : Reopened / Needs Triage
    FIXED --> OPEN : Verification Failed
    CLOSED --> OPEN : Regression / Reopened
```

> **Note:** On creation, `BugService` enforces an initial status of `OPEN`. Updates via `PUT /api/bugs/{id}` allow changing to any valid status (`OPEN`, `IN_PROGRESS`, `FIXED`, `CLOSED`).

---

## Severity and Priority Levels

### Severity Levels
| Level | Meaning |
|---|---|
| `LOW` | Minor cosmetic or non-blocking issue |
| `MEDIUM` | Standard defect with a workaround (default) |
| `HIGH` | Major functionality impaired |
| `CRITICAL` | System crash, data loss, or critical blocker |

### Priority Levels
| Level | Meaning |
|---|---|
| `LOW` | Address when capacity permits |
| `MEDIUM` | Normal resolution queue (default) |
| `HIGH` | Immediate or next-sprint attention |

---

## Technical Concepts Demonstrated

- **Layered Spring Boot Architecture:** Clean separation of concerns across `BugController`, `BugService`, `BugRepository`, and `Bug`.
- **RESTful API Design:** Semantic HTTP methods (`GET`, `POST`, `PUT`, `DELETE`) and status codes (`200`, `201`, `204`, `404`).
- **ORM & Derived Queries:** Spring Data JPA derived query methods (`findByStatus`, `findByPriority`, `findByTitleContainingIgnoreCase`, `countByStatus`) and JPA lifecycle hooks (`@PrePersist`, `@PreUpdate`).
- **Bean Validation:** Declarative request validation with `@Valid`, `@NotBlank`, `@Size`, and `@Pattern`.
- **XSS-Safe DOM Manipulation:** Frontend rendering using `document.createElement` and `textContent` rather than raw HTML string interpolation.
- **Externalized Configuration:** Reading database secrets securely from the `DB_PASSWORD` environment variable.

---

## Project Limitations

- **No Authentication or Authorization:** User login, registration, sessions/JWT, and role-based access control (RBAC) are **not implemented**; all endpoints and dashboard actions are publicly accessible.
- **No Global Exception Handler:** Validation and server errors use Spring Boot's default error structure, and the UI shows generic HTTP error status text.
- **Client-Side Filtering:** The dashboard fetches all records via `GET /api/bugs` and filters by title, status, and priority in browser memory rather than querying `/api/bugs/search`, `/api/bugs/status/{status}`, or `/api/bugs/priority/{priority}`.
- **No Pagination:** Large datasets are returned in a single list response without server-side pagination or sorting parameters.
- **Minimal Automated Test Suite:** Only the default Spring Boot `contextLoads` test template is present; no controller, service, or end-to-end test suite has been added.

---

## Future Enhancements

- Implement Spring Security with user authentication (JWT or session-based) and role-based access control (Reporter, Developer, Admin).
- Add a `@RestControllerAdvice` global exception handler returning structured field-level validation errors.
- Wire the UI search and filter controls directly to paginated backend endpoints (`Pageable`).
- Add bug comments, activity history/audit logs, and file/screenshot attachments.
- Expand automated unit and integration tests using JUnit 5, MockMvc, and Testcontainers/H2.
