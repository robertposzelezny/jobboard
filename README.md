# JobBoard – portal ofert pracy i zleceń

Prosty portal ogłoszeń: użytkownicy publikują **oferty pracy** i **jednorazowe zlecenia**, a inni na nie aplikują. Autor oferty przegląda aplikacje i akceptuje lub odrzuca kandydatów, a kandydat śledzi status swoich aplikacji. Jedno konto służy zarówno do publikowania ofert, jak i do aplikowania.
Backend: **NestJS (TypeScript) w Clean Architecture** + **Prisma** + **PostgreSQL**. Frontend: **React + TypeScript + Material UI**. Autoryzacja oparta o **JWT**.

- **Autor:** Robert Poszelężny, gr. L3
- **Przedmiot:** Programowanie Aplikacji Webowych (EF/AA-DI) – TematAPI2026
- **Dokumentacja projektu (Google Docs):** _link zostanie dodany_
- **Status:** etap 0 – koncepcja (model danych, kontrakt API, środowisko Docker + Git)

---

## 🚀 Funkcjonalności

- **Konta**
  - Rejestracja i logowanie (token JWT w nagłówku `Authorization: Bearer <token>`)
  - Role: `USER` (publikuje oferty i aplikuje), `ADMIN` (moderator portalu)
- **Oferty**
  - Dwa typy: oferta pracy (`JOB`, widełki miesięczne brutto) i zlecenie (`TASK`, budżet za całość)
  - Dodawanie, edycja, zamykanie, wznawianie i usuwanie własnych ofert
  - Lista dostępna bez logowania: paginacja, wyszukiwanie, filtry (typ, kategoria, tryb pracy, lokalizacja, minimalne wynagrodzenie) i sortowanie
  - Oferta po terminie ważności automatycznie znika z listy
- **Aplikacje**
  - Aplikowanie z wiadomością, linkiem do CV i oczekiwaną stawką
  - „Moje aplikacje” ze statusami `PENDING` / `ACCEPTED` / `REJECTED` / `WITHDRAWN` i możliwością wycofania
  - Autor przegląda aplikacje na swoją ofertę i akceptuje lub odrzuca kandydatów
- **Reguły biznesowe pilnowane przez domenę**
  - Nie można aplikować na własną ofertę (`403`) ani dwa razy na tę samą (`409`)
  - Aplikować można tylko na ofertę aktywną i niewygasłą (`409`)
  - Akceptacja wykonawcy zlecenia zamyka ofertę i odrzuca pozostałe aplikacje – w jednej transakcji
  - Ofertę z aplikacjami można tylko zamknąć, nie usunąć (`409`); ADMIN usuwa dowolną ofertę
- **Rozszerzenia (plan):** edycja profilu, zarządzanie kategoriami i lista użytkowników dla ADMIN

---

## 🏗 Architektura

Backend jest zbudowany w **Clean Architecture**: zależności wskazują wyłącznie do środka, więc reguły portalu (kto może aplikować, kiedy oferta się zamyka) nie znają NestJS, Prisma ani bazy danych.

```mermaid
flowchart LR
    SPA["React SPA"] -- "HTTP + JWT" --> P
    subgraph API["Backend – NestJS"]
        P["Presentation<br/>kontrolery, DTO, guardy"] --> A["Application<br/>use case'y, porty"]
        I["Infrastructure<br/>Prisma, bcrypt, JWT, config"] --> A
        A --> D["Domain<br/>encje, reguły, value objects"]
        I --> D
    end
    I -- "SQL" --> DB[("PostgreSQL 17")]
```

| Warstwa | Odpowiedzialność | Zależy od |
|---|---|---|
| `domain` | encje z zachowaniem (np. `Offer.assertCanApply()`, `Application.changeStatus()`), value objects (`Salary`, `OfferType`, `WorkMode`), błędy domenowe | niczego |
| `application` | przypadki użycia, jeden plik na operację (np. `ApplyToOfferUseCase`); porty: repozytoria, `PasswordHasher`, `TokenService`, `UnitOfWork` | domain |
| `infrastructure` | repozytoria Prisma, mappery Prisma ↔ domena, bcrypt, JWT, transakcje, walidacja `.env` | application, domain |
| `presentation` | kontrolery REST, DTO z class-validator i Swagger, guardy JWT i ról, filtr błędów domeny → HTTP | application |
| `modules` | moduły NestJS (composition root) łączące porty z implementacjami | wszystkich |

Porty są klasami abstrakcyjnymi pełniącymi rolę tokenów DI w NestJS, a use case'y to zwykłe klasy TypeScript – testuje się je z repozytoriami in-memory, bez bazy.

---

## 🧰 Technologie

| Obszar | Technologie |
|---|---|
| Frontend | React + TypeScript, Vite, React Router, Material UI, TanStack Query, Axios, React Hook Form + Zod |
| Backend | Node.js 24 LTS, NestJS, Prisma ORM, @nestjs/config, class-validator, Passport JWT, bcrypt, helmet |
| Dokumentacja API | @nestjs/swagger (OpenAPI) – `/api/docs` |
| Baza danych | PostgreSQL 17 |
| Testy | Jest (jednostkowe), Supertest (e2e) |
| Środowisko | Docker, Docker Compose, Git + GitHub |

---

## ⚙️ Wymagania

- Docker + Docker Compose
- Node.js 24 LTS i npm (tylko do uruchamiania bez Dockera)
- Git

---

## ▶️ Uruchomienie

### 1. Docker Compose (całość)

```bash
git clone https://github.com/robertposzelezny/jobboard.git
cd jobboard
cp .env.example .env
docker compose up --build
docker compose exec backend npx prisma db seed   # konto administratora, kategorie i przykładowe oferty
```

| Usługa | Adres |
|---|---|
| Frontend | http://localhost:5173 |
| API | http://localhost:3000/api/v1 |
| Swagger | http://localhost:3000/api/docs |
| Adminer | http://localhost:8080 (serwer: `db`) |

> Na etapie koncepcji, zanim powstaną katalogi `backend/` i `frontend/`, można uruchomić samą bazę (po `cp .env.example .env`): `docker compose up -d db adminer`.

### 2. Lokalnie (baza w Dockerze, API i frontend z npm)

```bash
docker compose up -d db
cd backend && npm install && npx prisma migrate dev && npm run start:dev
cd ../frontend && npm install && npm run dev
```

---

## 🔐 Zmienne środowiskowe

Wzór w pliku `.env.example` (plik `.env` nie trafia do repozytorium).

| Zmienna | Przykład | Opis |
|---|---|---|
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` | `jobboard` | dane bazy w kontenerze `db` |
| `PORT` | `3000` | port API |
| `DATABASE_URL` | `postgresql://jobboard:jobboard@localhost:5432/jobboard?schema=public` | połączenie Prisma (w Dockerze nadpisywane hostem `db`) |
| `JWT_SECRET` | długi losowy ciąg | klucz podpisu tokenów |
| `JWT_EXPIRES_IN` | `1h` | ważność tokenu |
| `CORS_ORIGIN` | `http://localhost:5173` | dozwolony adres frontendu |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | `admin@jobboard.local` | konto administratora z seeda |
| `VITE_API_URL` | `http://localhost:3000/api/v1` | adres API dla frontendu |

---

## 📡 Endpointy API

Prefiks `/api/v1`, dane w JSON. Publiczne są `/health`, `/auth/register`, `/auth/login`, `GET /offers`, `GET /offers/:id` i `GET /categories`; pozostałe żądania wymagają nagłówka `Authorization: Bearer <token>`.

### Health i Auth
- `GET /health` – stan API i połączenia z bazą
- `POST /auth/register` – rejestracja (rola `USER`)
- `POST /auth/login` – logowanie, zwraca token JWT

### Me – zalogowany użytkownik
- `GET /me` – profil
- `GET /me/offers` – moje oferty z liczbą aplikacji
- `GET /me/applications` – moje aplikacje ze statusem
- `PATCH /me` – edycja profilu _(rozszerzenie)_

### Categories
- `GET /categories` – lista kategorii
- `POST /categories`, `PATCH /categories/:id`, `DELETE /categories/:id` – zarządzanie kategoriami (ADMIN) _(rozszerzenie)_

### Offers
- `GET /offers` – aktywne oferty: paginacja, wyszukiwanie `q`, filtry (`type`, `categoryId`, `workMode`, `location`, `salaryMin`), sortowanie
- `GET /offers/:id` – szczegóły oferty
- `POST /offers` – dodanie oferty
- `PATCH /offers/:id` – edycja, zamknięcie lub wznowienie (autor, ADMIN)
- `DELETE /offers/:id` – usunięcie (autor tylko oferty bez aplikacji, ADMIN dowolnej)

### Applications
- `POST /offers/:id/applications` – aplikowanie na ofertę (zalogowany, nie autor)
- `GET /offers/:id/applications` – aplikacje na ofertę (autor, ADMIN)
- `GET /applications/:id` – szczegóły aplikacji (kandydat, autor oferty, ADMIN)
- `PATCH /applications/:id/status` – akceptacja lub odrzucenie (autor oferty), wycofanie (kandydat)

### Users _(rozszerzenie)_
- `GET /users` – lista użytkowników (ADMIN)

### Paginacja, filtrowanie i sortowanie

| Parametr | Domyślnie | Opis |
|---|---|---|
| `page` | `1` | numer strony, od 1 |
| `limit` | `10` | rekordów na stronie, 1–100 |
| `sort` | `createdAt` | pole z białej listy: `createdAt`, `expiresAt`, `salaryMax`, `title` |
| `order` | `desc` | `asc` lub `desc` |
| `q` | – | wyszukiwanie w tytule i opisie |
| `status` | – | filtr w `/me/offers`, `/me/applications` i `/offers/:id/applications` |

### Format odpowiedzi

Lista:
```json
{
  "data": [
    {
      "id": "8c1e4b7a-2f3d-4e5a-9b6c-7d8e9f0a1b2c",
      "type": "TASK",
      "title": "Montaż szafy wnękowej",
      "location": "Wrocław",
      "workMode": "ONSITE",
      "salaryMin": 400,
      "salaryMax": 600,
      "status": "ACTIVE",
      "expiresAt": "2027-01-10T23:59:59Z"
    }
  ],
  "meta": { "page": 1, "limit": 10, "totalItems": 37, "totalPages": 4 }
}
```

Błąd:
```json
{
  "statusCode": 409,
  "error": "Conflict",
  "message": "Aplikacja na tę ofertę została już złożona",
  "path": "/api/v1/offers/8c1e4b7a-2f3d-4e5a-9b6c-7d8e9f0a1b2c/applications",
  "timestamp": "2026-12-08T10:16:02Z"
}
```

---

## ❗ Kody HTTP

- `200 OK` – odczyt, aktualizacja, logowanie
- `201 Created` – utworzenie konta, oferty lub aplikacji
- `204 No Content` – usunięcie
- `400 Bad Request` – błąd walidacji (lista błędów w polu `details`)
- `401 Unauthorized` – brak, nieprawidłowy lub wygasły token
- `403 Forbidden` – cudza oferta lub aplikacja, aplikacja na własną ofertę, brak roli ADMIN
- `404 Not Found` – zasób nie istnieje
- `409 Conflict` – duplikat e-maila lub aplikacji, oferta zamknięta lub wygasła, niedozwolona zmiana statusu
- `500 Internal Server Error` – nieoczekiwany błąd serwera
- `503 Service Unavailable` – `/health`, gdy baza nie odpowiada

---

## 🗄 Model danych (ERD)

```mermaid
erDiagram
    USERS ||--o{ OFFERS : "publikuje"
    CATEGORIES ||--o{ OFFERS : "grupuje"
    OFFERS ||--o{ APPLICATIONS : "otrzymuje"
    USERS ||--o{ APPLICATIONS : "składa"

    USERS {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar full_name
        varchar phone "NULL"
        user_role role
        timestamptz created_at
        timestamptz updated_at
    }
    CATEGORIES {
        uuid id PK
        varchar name UK
        timestamptz created_at
    }
    OFFERS {
        uuid id PK
        uuid author_id FK
        uuid category_id FK
        offer_type type
        varchar title
        text description
        varchar location "NULL"
        work_mode work_mode
        numeric salary_min "NULL"
        numeric salary_max "NULL"
        offer_status status
        timestamptz expires_at
        timestamptz created_at
        timestamptz updated_at
    }
    APPLICATIONS {
        uuid id PK
        uuid offer_id FK
        uuid applicant_id FK
        text message
        varchar cv_url "NULL"
        numeric expected_salary "NULL"
        application_status status
        timestamptz created_at
        timestamptz updated_at
    }
```

Para `(offer_id, applicant_id)` w tabeli `applications` jest unikalna – jedna osoba aplikuje na ofertę tylko raz.

Enumy: `user_role` (USER, ADMIN), `offer_type` (JOB, TASK), `work_mode` (ONSITE, REMOTE, HYBRID), `offer_status` (ACTIVE, CLOSED), `application_status` (PENDING, ACCEPTED, REJECTED, WITHDRAWN).

### Statusy aplikacji

```mermaid
stateDiagram-v2
    [*] --> PENDING: kandydat aplikuje
    PENDING --> ACCEPTED: autor akceptuje
    PENDING --> REJECTED: autor odrzuca
    PENDING --> WITHDRAWN: kandydat wycofuje
    ACCEPTED --> [*]
    REJECTED --> [*]
    WITHDRAWN --> [*]
```

Akceptacja aplikacji na zlecenie (`TASK`) dodatkowo zamyka ofertę (`CLOSED`) i odrzuca pozostałe aplikacje `PENDING`. Każda inna zmiana statusu zwraca `409 Conflict`.

---

## 📂 Struktura projektu

```
jobboard/
├── backend/                     # API – NestJS, Clean Architecture
│   ├── prisma/                  # schema.prisma, migracje, seed
│   ├── src/
│   │   ├── domain/              # encje, value objects, reguły, błędy domenowe
│   │   ├── application/         # use case'y (auth, offers, applications, categories) i porty
│   │   ├── infrastructure/      # config, persistence (Prisma), security (bcrypt, JWT)
│   │   ├── presentation/http/   # controllers, dto, guards, filters
│   │   ├── modules/             # moduły NestJS – composition root
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── test/                    # testy e2e
│   └── Dockerfile
├── frontend/                    # SPA – React + Vite + MUI
│   ├── src/
│   │   ├── app/                 # router, providery
│   │   ├── api/                 # klient HTTP (Axios + Bearer) i serwisy API
│   │   ├── features/            # auth, offers, applications (widoki, hooki)
│   │   ├── components/          # komponenty wspólne
│   │   └── types/               # typy kontraktu API
│   └── Dockerfile
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## 🌿 Praca z Git

- `main` – tylko działający kod, bez commitów „work in progress”
- nowe funkcje na gałęziach `feature/<opis>` (np. `feature/offers-crud`), poprawki na `fix/<opis>`, dokumentacja na `docs/<opis>`
- scalanie do `main` przez pull request, gdy projekt się buduje, a testy przechodzą
- krótkie, opisowe commity w konwencji Conventional Commits, np. `feat(applications): add apply endpoint`, `fix(offers): hide expired offers`
- tag po każdym etapie funkcjonalnym: `v0.1.0` oferty, `v0.2.0` logowanie i role, `v0.3.0` aplikacje, `v1.0.0` wersja końcowa

---

## 🗺 Plan realizacji

- [x] Etap 0 – koncepcja: user stories, ERD, kontrakt API, repozytorium, docker-compose
- [ ] Etap 1 – inicjalizacja backendu: NestJS, katalogi Clean Architecture, ConfigModule, Prisma, Swagger, `/health`
- [ ] Etap 2 – kategorie i oferty: CRUD, paginacja, filtrowanie, sortowanie
- [ ] Etap 3 – rejestracja, logowanie JWT, role i sprawdzanie autora
- [ ] Etap 4 – aplikacje: aplikowanie, statusy, zamykanie zlecenia, endpointy `/me`
- [ ] Etap 5 – inicjalizacja frontendu: Vite, React, MUI, routing, klient API
- [ ] Etap 6 – widoki: lista ofert, szczegóły, formularze, „Moje oferty”, „Moje aplikacje”
- [ ] Etap 7 – testy e2e, seed, poprawki, wersja `v1.0.0`

---

## 👤 Autor

- Robert Poszelężny – [@robertposzelezny](https://github.com/robertposzelezny), gr. L3

---

## 📜 Licencja

Projekt dostępny na licencji MIT.
