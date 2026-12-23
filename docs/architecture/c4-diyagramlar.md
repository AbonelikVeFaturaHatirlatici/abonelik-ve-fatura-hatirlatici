# C4 Diagrams: Subscription Reminder
 
GitHub renders the Mermaid diagrams on this page automatically. The text on each arrow says what is carried over that connection.
 
## Level 1: System context (system boundary)
 
Who uses the system, and who does the system talk to?
 
```mermaid
flowchart LR
    user["<b>User</b><br/>Person who tracks their subscriptions"]
 
    subgraph boundary["System boundary: Subscription Reminder"]
        system["<b>Subscription Reminder</b><br/>Stores subscriptions, generates<br/>reminders before renewal"]
    end
 
    services["<b>Subscription services</b><br/>(Netflix, Spotify, etc.)<br/>NO integration"]
    push["<b>Push notification service</b><br/>NOT in the first release<br/>(a mock record is kept)"]
 
    user -->|"adds and lists subscriptions,<br/>removes them from tracking; sees reminders"| system
    system -.->|"no real notification is sent"| push
    system -.->|"never touches the real subscription"| services
```
 
**Inside the system boundary:** the mobile app, the backend API and the database.
 
**Outside the system boundary (on purpose):**
- Subscription services: The app only stores what the user enters. Removing a subscription from tracking does not cancel the real subscription at the service.
- Real push notifications: The first release keeps a mock record (`NotificationPort` interface, `MockNotifier` implementation).
- Payments, banking, reading e-mail, multiple currencies, iOS.
## Level 2: Containers
 
Which running parts does the system consist of, and how do they talk to each other?
 
```mermaid
flowchart TB
    user["<b>User</b>"]
 
    subgraph system["Subscription Reminder"]
        mobile["<b>Mobile app</b><br/>React Native + Expo (TypeScript)<br/>Android"]
 
        subgraph apiBox["<b>Backend API</b>  (FastAPI, single process)"]
            http["API layer<br/>register, login, subscription and reminder endpoints"]
            domain["Domain module<br/>next_renewal, reminder rule<br/>(pure functions)"]
            scheduler["Daily job (APScheduler)<br/>every day at 09:00 Europe/Istanbul"]
            notification["NotificationPort<br/>MockNotifier"]
        end
 
        db[("<b>PostgreSQL</b><br/>users, subscriptions, reminders")]
    end
 
    user -->|"taps"| mobile
    mobile -->|"HTTPS, JSON, JWT<br/>(contract: api/openapi.yaml)"| http
    http --> domain
    http -->|"SQL"| db
    scheduler --> domain
    scheduler -->|"adds reminders<br/>(unique constraint prevents duplicates)"| db
    scheduler --> notification
```
 
| Part | Responsibility | Decision record |
|---|---|---|
| Mobile app | Five screens (sign-in and registration, subscription list, detail, add, reminders), typed API client, secure token storage; internals in Level 3 | ADR-004, ADR-006 |
| API layer | Routers, request validation, authentication (JWT), responses; calls the services layer (Level 3) | ADR-001, ADR-004 |
| Domain module | Renewal date and reminder rules; independent of web and database | ADR-003 |
| Daily job | Generates the reminders for 3 days and 1 day before renewal and marks them `sent_mock` after a successful (mock) send | ADR-002 |
| NotificationPort | Notification interface; mock record in the first release | ADR-002 |
| PostgreSQL | Persistent data; unique constraints also protect the rules in the database | ADR-002, ADR-003 |
 
How it runs: Docker Compose starts two containers: `api` (API + daily job) and `db` (PostgreSQL). One `docker compose up -d --build` command is enough; no `.env` file is needed, because the `api` entrypoint generates the `JWT_SECRET` on the first start and keeps it in a volume (F-01). The mobile app runs on the device. In the Android emulator the API address is `http://10.0.2.2:8000`.
 
Change introduced in Sprint 2: The mobile app calls the API through a typed client generated from the `api/openapi.yaml` contract (S2-06, ADR-006). During development, the Prism mock server can be used before the backend is ready.

Change introduced in Sprint 3: The tests run against a real PostgreSQL 16 database. GitHub Actions has five jobs (`api-e2e` and `sonarcloud` were added for the final): `openapi-lint` (Spectral), `backend-test` (ruff and pytest with a `postgres:16-alpine` service container, coverage at least 50%), `api-e2e` (15 end-to-end scenarios against the API and PostgreSQL started with Docker Compose), `mobile-lint` (ESLint, TypeScript check and Jest, coverage at least 50%) and `sonarcloud` (static analysis and quality gate, using the backend and mobile coverage reports) (ADR-005). The `api` container starts the daily job from the application lifespan unless `SCHEDULER_ENABLED=false`.
 
## Level 3: Components (Backend API)
 
The inside of the `api` container. The text on each arrow says what is carried. Dependencies point one way only: `domain/` depends on nothing (ADR-001).
 
Status note: As of Sprint 3 all components below are implemented (routers, services, security, the daily reminder job in `app/services/reminder_job.py`, scheduled in `app/infra/scheduler.py`, and `MockNotifier`), together with `domain/` and `infra/`. Routers call the services (`app/services/`); services use the domain functions and the data layer. Routers contain no queries; they only pass the database session to the services.
 
```mermaid
flowchart TB
    mobile["<b>Mobile app</b>"]
    db[("<b>PostgreSQL</b>")]

    subgraph api["Backend API (FastAPI, single process)"]
        subgraph apiLayer["API layer (app/api)"]
            routerAuth["<b>auth router</b><br/>POST /auth/register<br/>POST /auth/login"]
            routerSub["<b>subscriptions router</b><br/>POST, GET /subscriptions<br/>GET /subscriptions/{id}<br/>POST /subscriptions/{id}/cancel"]
            routerRem["<b>reminders router</b><br/>GET /reminders"]
            security["<b>Security</b><br/>JWT creation and verification (24 hours)<br/>argon2 password hash"]
            errors["<b>Error handler</b><br/>app/infra/errors.py<br/>one format: { code, message }"]
        end

        subgraph serviceLayer["Services (app/services)"]
            authSvc["<b>auth service</b><br/>register, login"]
            subSvc["<b>subscriptions service</b><br/>create, list, get, cancel"]
            remSvc["<b>reminders service</b><br/>list, newest remindOn first"]
            dailyJob["<b>Daily reminder job</b><br/>reminder_job.py<br/>phase 1: generate, phase 2: dispatch"]
        end

        subgraph domainLayer["Domain module (app/domain), pure functions"]
            rules["<b>rules</b><br/>input rules: e-mail, service name,<br/>amount 1 to 100,000,000 kuruş,<br/>start date range"]
            renewal["<b>renewal</b><br/>next_renewal(start, period, after)"]
            reminders["<b>reminders</b><br/>due_reminders(start, period,<br/>created_on, today)"]
            port["<b>NotificationPort</b><br/>(interface)"]
        end

        subgraph dataLayer["Data layer (app/infra)"]
            repo["<b>Models and data access</b><br/>users, subscriptions, reminders<br/>SQLAlchemy + Alembic"]
            scheduler["<b>Scheduler</b><br/>scheduler.py: APScheduler cron,<br/>09:00 Europe/Istanbul<br/>started by the app lifespan (main.py)<br/>if SCHEDULER_ENABLED"]
            mock["<b>MockNotifier</b><br/>notifier.py: writes a log line,<br/>sends nothing"]
        end
    end

    mobile -->|"HTTPS, JSON, Bearer JWT"| routerAuth
    mobile -->|"HTTPS, JSON, Bearer JWT"| routerSub
    mobile -->|"HTTPS, JSON, Bearer JWT"| routerRem

    routerSub -->|"token verification"| security
    routerRem -->|"token verification"| security
    routerAuth -.->|"400, 401, 409"| errors
    routerSub -.->|"400, 404, 409"| errors

    routerAuth --> authSvc
    routerSub --> subSvc
    routerRem --> remSvc

    authSvc -->|"password hash, token"| security
    authSvc -->|"normalize e-mail"| rules
    subSvc -->|"validate input"| rules
    subSvc -->|"renewal date"| renewal
    authSvc -->|"user create, look up by e-mail"| repo
    subSvc -->|"create, list, cancel"| repo
    remSvc -->|"list query"| repo

    scheduler -->|"09:00 every day"| dailyJob
    dailyJob -->|"active subscriptions"| repo
    dailyJob -->|"today, start date, period"| reminders
    reminders --> renewal
    dailyJob -->|"inserts new reminders<br/>(unique constraint rejects duplicates)"| repo
    dailyJob -->|"send_reminder(notification)"| port
    port --- mock
    dailyJob -->|"after a successful send:<br/>status = sent_mock"| repo

    repo -->|"SQL"| db
```
 
| Component | Responsibility | Decision record |
|---|---|---|
| auth router | Register and login endpoints; hands the work to the auth service | ADR-004 |
| Services | `app/services/`: use cases that combine the domain functions, the security layer and the data layer. Routers call services | ADR-001 |
| subscriptions router | Create, list, get one, cancel a subscription; ownership check | ADR-001 |
| reminders router | The user's reminder list, newest `remindOn` first (AT-28) | ADR-002 |
| Security | JWT (24 hours), argon2; secret key comes from the `JWT_SECRET` environment variable. | ADR-004 |
| Error handler | `app/infra/errors.py`; returns every error as `{ code, message }` (codes in English, messages in Turkish) | ADR-004 |
| rules | `app/domain/rules.py`: input rules as pure functions (e-mail lower-casing and length, trimmed service name, amount 1 to 100,000,000 kuruş, date-only start date from 2000-01-01 to today + 366 days); violations become `400 VALIDATION_ERROR` | ADR-003 |
| renewal | Renewal date: calculated from the start date, last day of the month in short months | ADR-003 |
| reminders (domain) | Reminders due today for 3 days and 1 day before; does not generate one that falls in the past, catches up on missed ones | ADR-002 |
| Models and data access | `app/infra/models.py`, `db.py`; database access; partial unique indexes and CHECK constraints are in the schema | ADR-001, ADR-003 |
| Scheduler | `app/infra/scheduler.py`: APScheduler cron trigger at 09:00 Europe/Istanbul, `max_instances=1`, `coalesce=True`, one hour of misfire grace; started and stopped by the application lifespan (`app/main.py`) when `SCHEDULER_ENABLED` is true | ADR-002 |
| Daily reminder job | Phase 1 generates the records (`ON CONFLICT DO NOTHING`, in batches), phase 2 hands the due ones to `NotificationPort`, one transaction each (`FOR UPDATE SKIP LOCKED`), and sets `sent_mock` after a successful send; a failed send is retried on the next run | ADR-002 |
| NotificationPort / MockNotifier | `NotificationPort.send_reminder` is the interface; `MockNotifier` only writes a log line (no e-mail address) instead of a real push. If real push is added, only the adapter changes | ADR-002 |
 
## Level 3: Components (Mobile app)

The inside of the Android app (React Native + Expo, TypeScript, `mobile/`). The app has five screens (D-23): S1 sign-in and registration, S2 subscription list, S3 subscription detail, S4 add subscription, S5 reminders. S2 and S5 are tabs of one main view with a bottom bar; S1, S3 and S4 are full screens. The screens follow the Figma prototype (S2-04) and `docs/product/08-user-flows-and-prototype-spec.md`.

Status note: The screens, navigation and state are built (S2-05). The data layer calls the API through the HTTP client generated from `api/openapi.yaml` (`api/httpApi.ts`, S2-06, #68); the token is kept in Expo SecureStore (`auth/tokenStorage.ts`). A `401` from a protected call is reported through a small event channel (`auth/sessionEvents.ts`) and `AuthContext` ends the session (US-11, #87). `mockApi` is still available and is selected with `EXPO_PUBLIC_USE_MOCK_API`. Decisions: ADR-006. Jest tests cover the helpers, the API client, the contexts and the sign-in screen; the other screens are checked by hand (acceptance results, Sprint 3).

```mermaid
flowchart TB
    user["<b>User</b>"]
    api["<b>Backend API</b><br/>(10.0.2.2:8000 in the emulator)"]

    subgraph mobile["Mobile app (mobile/src)"]
        subgraph nav["Navigation"]
            root["<b>RootNavigator</b><br/>no session: S1 only<br/>session: Main, S3, S4"]
            tabs["<b>MainTabs</b><br/>S2 and S5 tabs, bottom bar,<br/>overflow menu (sign out)"]
        end

        subgraph screens["Screens"]
            s1["<b>S1 Sign-in and registration</b>"]
            s2["<b>S2 Subscription list</b>"]
            s3["<b>S3 Subscription detail</b><br/>remove from tracking (warning)"]
            s4["<b>S4 Add subscription</b>"]
            s5["<b>S5 Reminders</b><br/>label: sent (mock)"]
        end

        subgraph state["State"]
            authCtx["<b>AuthContext</b><br/>token, sign in, register,<br/>sign out, session expired"]
            dataCtx["<b>DataContext</b><br/>subscriptions and reminders,<br/>loading and error states"]
            snackCtx["<b>SnackbarContext</b><br/>short feedback messages"]
        end

        subgraph dataLayer["Data layer (mobile/src/data)"]
            client["<b>API client</b><br/>api.ts<br/>HTTP client generated from<br/>openapi.yaml (default),<br/>mockApi (EXPO_PUBLIC_USE_MOCK_API)"]
            errorMap["<b>Error layer</b><br/>apiError.ts<br/>{ code, message } to ApiRequestError,<br/>no connection to ApiNetworkError"]
        end

        helpers["<b>Helpers</b><br/>validation, formatting (kuruş to TL),<br/>text catalogue, renewal date"]
        storage["<b>Token storage</b><br/>Expo SecureStore (JWT)<br/>tokenStorage.ts"]
        events["<b>Session events</b><br/>sessionEvents.ts<br/>401 notification"]
    end

    user -->|"taps, fills in forms"| screens
    root --- tabs
    root --- s1
    root --- s3
    root --- s4
    tabs --- s2
    tabs --- s5

    s1 -->|"e-mail, password"| authCtx
    s2 -->|"list, open detail"| dataCtx
    s3 -->|"cancel"| dataCtx
    s4 -->|"new subscription data"| dataCtx
    s5 -->|"reminder list"| dataCtx
    screens -->|"form checks, formatting"| helpers

    authCtx -->|"register, login"| client
    dataCtx -->|"list, create, cancel, reminders"| client
    authCtx -.->|"read, write token"| storage
    client -->|"HTTPS, JSON, Bearer JWT"| api
    client -->|"error body"| errorMap
    errorMap -->|"error with a Turkish message"| screens
    client -.->|"401 on a protected call"| events
    events -.->|"end the session"| authCtx
    screens -.->|"messages"| snackCtx
```

| Component | Responsibility |
|---|---|
| RootNavigator | Shows only S1 without a session; with a session it shows the main view, S3 and S4. After sign-out or a `401` it returns to S1 and the back button does not return to data screens (flow F6) |
| MainTabs | Hosts S2 and S5 with the bottom bar and the overflow menu; the bottom bar is hidden on S1, S3 and S4 |
| Screens | Show the empty, filled and error states; do not call the API directly, they use the contexts |
| AuthContext | Holds the session token; registration signs the user in automatically (D-23); a `401` ends the session with "Oturumunuz sona erdi." (D-24) |
| DataContext | Holds the subscription and reminder lists and their loading and error states |
| SnackbarContext | Short feedback messages shown by the screens |
| Session events | `auth/sessionEvents.ts`: the API client reports a `401` from a protected call; `AuthContext` listens and ends the session. |
| API client | The single place for network calls; the types come from the contract and are never edited by hand |
| Error layer | `apiError.ts`: the only place that parses the `{ code, message }` body. A server error becomes `ApiRequestError` and the server's Turkish `message` is shown as it is (D-19); a missing connection or a timeout becomes `ApiNetworkError` with the app's own Turkish text |
| Helpers | Form validation, amount entry in lira converted to integer kuruş without rounding (D-26), amount display as `229,99 ₺`, renewal date for display |
| Token storage | The JWT is kept in secure storage on the device (NFR-S5); `tokenStorage.ts` uses Expo SecureStore with an in-memory cache and loads the token at startup |

These diagrams are consistent with the class and sequence diagrams in `docs/architecture/uml.md`. Class names are the same as in the domain module.