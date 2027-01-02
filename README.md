# BookLoop
A web platform to buy, sell, exchange or donate second-hand books.

**Unique feature: Book Journey.** Readers leave notes on a book, so you can see who had it before.

## Tech stack
Angular, HTML, CSS, Flask (Python), PostgreSQL

## Team
- Shivani: database, backend, integration
- Prachi: home, search, book details pages
- Riya: register, login, add book, dashboard pages

## Run the backend
1. Create an empty PostgreSQL database named `bookloop_app`.
2. Create `backend/.env`:
```
DATABASE_URL=postgresql+psycopg2://postgres:YOURPASSWORD@localhost:5432/bookloop_app
SECRET_KEY=any-long-random-text
```
3. In Git Bash:
```
cd backend
py -m venv venv
source venv/Scripts/activate
python -m pip install -r requirements.txt
python -m flask run
```

## Run the frontend (after it is added)
```
cd frontend
npm install
ng serve --proxy-config proxy.conf.json
```

## API list
Routes marked * need the header `Authorization: Bearer <token>`.

| Method | URL | Send | Use |
|---|---|---|---|
| POST | /api/register | name, email, password, city | Register |
| POST | /api/login | email, password | Get token |
| POST | /api/books * | title, author, type, condition, price, photo | Add book |
| GET | /api/books?q= | | List or search |
| GET | /api/books/{id} | | Book details |
| PUT | /api/books/{id} * | title, author, type, condition, price, photo | Edit my book |
| DELETE | /api/books/{id} * | | Delete my book |
| GET | /api/me * | | My profile and books |
| PUT | /api/me/photo * | photo | Set profile photo |
| POST | /api/books/{id}/relist * | type, price | List a received book again |
| POST | /api/books/{id}/request * | | Request a book |
| GET | /api/requests * | | My requests |
| POST | /api/requests/{id}/accept * | | Accept |
| POST | /api/requests/{id}/reject * | | Reject |
| POST | /api/books/{id}/journey * | note | Add note |
| GET | /api/books/{id}/journey | | View journey |

`type` is `sell`, `exchange` or `donate`.