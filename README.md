# Planner API (Spring Boot)

Small Spring Boot app that serves the planner page and stores your progress in a database.

- `GET /api/progress` returns your saved JSON (204 if nothing saved yet)
- `PUT /api/progress` replaces it (body must be a JSON object, max 500k chars)
- Everything (page and API) sits behind HTTP Basic login. One user, set by environment variables.
- Stack: Spring Boot 4.1, Java 21, Spring Web MVC, Spring Security, Spring Data JPA, H2 (default) or PostgreSQL.

## Run locally
Needs Java 21 and Maven.

    PLANNER_PASSWORD='choose-a-long-password' mvn spring-boot:run
    # open http://localhost:8080 and sign in as user "me"

The app refuses to start without `PLANNER_PASSWORD`. Data is kept in `./data/planner` (H2 file DB).

Tests: `mvn test`

## Run with Docker
    docker build -t planner .
    docker run -p 8080:8080 -e PLANNER_PASSWORD='choose-a-long-password' -v planner-data:/app/data planner

## Configuration (environment variables)
| Variable | Meaning | Default |
|---|---|---|
| `PLANNER_PASSWORD` | login password (required) | none |
| `PLANNER_USER` | login user | `me` |
| `DATABASE_URL` | JDBC URL, e.g. `jdbc:postgresql://host:5432/planner` | local H2 file |
| `DATABASE_USER` / `DATABASE_PASSWORD` | database credentials | `sa` / empty |
| `PORT` | HTTP port | `8080` |

## Deploying
Deploy on any host that runs Docker or Java and gives you **HTTPS** (HTTP Basic sends the password with every request, so never expose it over plain HTTP). With a host that has an ephemeral disk, use PostgreSQL via `DATABASE_URL`; the H2 file would be lost on redeploy.

## Notes and next steps
- Tables are created by Hibernate (`ddl-auto=update`). Move to Flyway migrations when the schema grows.
- Spring Boot 4.1 is used because 3.5 is out of OSS support. Keep the version current.
- Good capstone upgrades: real users with registration and JWT, one row per week/problem instead of one JSON blob, optimistic locking (version column) for multi-device edits.
