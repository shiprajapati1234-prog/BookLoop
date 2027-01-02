import os
from flask import Flask, request
from flask_sqlalchemy import SQLAlchemy
from itsdangerous import URLSafeTimedSerializer
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = os.environ["DATABASE_URL"]
app.config["SECRET_KEY"] = os.environ["SECRET_KEY"]
db = SQLAlchemy(app)
signer = URLSafeTimedSerializer(app.config["SECRET_KEY"])

# ---------- Tables ----------
class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    city = db.Column(db.String(100))
    photo = db.Column(db.Text)

class Book(db.Model):
    __tablename__ = "books"
    id = db.Column(db.Integer, primary_key=True)
    owner_id = db.Column(db.ForeignKey("users.id"), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    author = db.Column(db.String(100))
    type = db.Column(db.String(20))  # sell, exchange, donate
    price = db.Column(db.Integer, default=0)
    status = db.Column(db.String(20), default="available")
    photo = db.Column(db.Text)
    condition = db.Column(db.String(20))

class BookRequest(db.Model):
    __tablename__ = "requests"
    id = db.Column(db.Integer, primary_key=True)
    book_id = db.Column(db.ForeignKey("books.id"), nullable=False)
    user_id = db.Column(db.ForeignKey("users.id"), nullable=False)
    status = db.Column(db.String(20), default="pending")

class Journey(db.Model):
    __tablename__ = "journey"
    id = db.Column(db.Integer, primary_key=True)
    book_id = db.Column(db.ForeignKey("books.id"), nullable=False)
    user_id = db.Column(db.ForeignKey("users.id"), nullable=False)
    note = db.Column(db.String(300))
    date = db.Column(db.DateTime, server_default=db.func.now())

with app.app_context():
    db.create_all()
    # create_all() does not add new columns to old tables, so add them here
    for table, column, kind in (("users", "photo", "TEXT"), ("books", "photo", "TEXT"),
                                ("books", "condition", "VARCHAR(20)")):
        db.session.execute(db.text(f"ALTER TABLE {table} ADD COLUMN IF NOT EXISTS {column} {kind}"))
    db.session.commit()

# ---------- Helpers ----------
def current_user_id():
    token = request.headers.get("Authorization", "").removeprefix("Bearer ")
    try:
        return signer.loads(token, max_age=86400)  # valid for 1 day
    except Exception:
        return None

def book_data(b):
    return {"id": b.id, "owner_id": b.owner_id, "title": b.title, "author": b.author,
            "type": b.type, "price": b.price, "status": b.status, "photo": b.photo,
            "condition": b.condition}

def bad_photo(photo):
    return bool(photo) and (not photo.startswith("data:image/") or len(photo) > 1_000_000)

def book_fields(d):
    """Checks the book form. Returns (fields, error message)."""
    title = (d.get("title") or "").strip()
    if not title or d.get("type") not in ("sell", "exchange", "donate"):
        return None, "Title and a valid type are required"
    if d.get("condition") not in ("New", "Like new", "Good", "Fair"):
        return None, "Choose the book's condition"
    if not d.get("photo") or bad_photo(d["photo"]):
        return None, "Add a cover photo smaller than 700 KB"
    price = d.get("price") or 0
    if not isinstance(price, int) or price < 0 or (d["type"] == "sell" and price == 0):
        return None, "Enter a price in whole rupees"
    return {"title": title, "author": d.get("author"), "type": d["type"],
            "price": price if d["type"] == "sell" else 0,
            "condition": d["condition"], "photo": d["photo"]}, None

def receiver_id(book_id):
    r = (BookRequest.query.filter_by(book_id=book_id, status="accepted")
         .order_by(BookRequest.id.desc()).first())
    return r.user_id if r else None

# ---------- Register and login ----------
@app.post("/api/register")
def register():
    d = request.get_json()
    if not all(d.get(k) for k in ("name", "email", "password")):
        return {"error": "Name, email and password are required"}, 400
    if User.query.filter_by(email=d["email"]).first():
        return {"error": "Email already registered"}, 409
    user = User(name=d["name"], email=d["email"], city=d.get("city"),
                password_hash=generate_password_hash(d["password"]))
    db.session.add(user)
    db.session.commit()
    return {"message": "Registered"}, 201

@app.post("/api/login")
def login():
    d = request.get_json()
    user = User.query.filter_by(email=d.get("email")).first()
    if not user or not check_password_hash(user.password_hash, d.get("password", "")):
        return {"error": "Wrong email or password"}, 401
    return {"token": signer.dumps(user.id), "name": user.name, "id": user.id}

# ---------- Books ----------
@app.post("/api/books")
def add_book():
    user_id = current_user_id()
    if not user_id:
        return {"error": "Please log in"}, 401
    fields, error = book_fields(request.get_json())
    if error:
        return {"error": error}, 400
    book = Book(owner_id=user_id, **fields)
    db.session.add(book)
    db.session.commit()
    return book_data(book), 201

@app.get("/api/books")
def list_books():
    q = request.args.get("q", "")
    books = (Book.query.filter(Book.title.ilike(f"%{q}%"), Book.status == "available")
             .order_by(Book.id.desc()).all())
    return [book_data(b) for b in books]

@app.get("/api/books/<int:book_id>")
def get_book(book_id):
    return book_data(db.get_or_404(Book, book_id))

@app.post("/api/books/<int:book_id>/relist")
def relist_book(book_id):
    user_id = current_user_id()
    book = db.get_or_404(Book, book_id)
    if book.status != "taken" or user_id != receiver_id(book_id):
        return {"error": "Not allowed"}, 403
    d = request.get_json()
    if d.get("type") not in ("sell", "exchange", "donate"):
        return {"error": "A valid type is required"}, 400
    book.owner_id, book.status = user_id, "available"
    book.type, book.price = d["type"], d.get("price", 0)
    db.session.commit()
    return book_data(book)

@app.put("/api/books/<int:book_id>")
def edit_book(book_id):
    book = db.get_or_404(Book, book_id)
    if book.owner_id != current_user_id():
        return {"error": "Not allowed"}, 403
    fields, error = book_fields(request.get_json())
    if error:
        return {"error": error}, 400
    for name, value in fields.items():
        setattr(book, name, value)
    db.session.commit()
    return book_data(book)

@app.delete("/api/books/<int:book_id>")
def delete_book(book_id):
    book = db.get_or_404(Book, book_id)
    if book.owner_id != current_user_id():
        return {"error": "Not allowed"}, 403
    BookRequest.query.filter_by(book_id=book_id).delete()
    Journey.query.filter_by(book_id=book_id).delete()
    db.session.delete(book)
    db.session.commit()
    return {"message": "Deleted"}

# ---------- Profile ----------
def profile_data(user):
    books = Book.query.filter_by(owner_id=user.id).order_by(Book.id.desc()).all()
    return {"name": user.name, "email": user.email, "photo": user.photo,
            "books": [book_data(b) for b in books]}

@app.get("/api/me")
def my_profile():
    user = db.session.get(User, current_user_id() or 0)
    if not user:
        return {"error": "Please log in"}, 401
    return profile_data(user)

@app.put("/api/me/photo")
def my_photo():
    user = db.session.get(User, current_user_id() or 0)
    if not user:
        return {"error": "Please log in"}, 401
    photo = request.get_json().get("photo")
    if not photo or bad_photo(photo):
        return {"error": "Use an image smaller than 700 KB"}, 400
    user.photo = photo
    db.session.commit()
    return profile_data(user)

# ---------- Requests ----------
@app.post("/api/books/<int:book_id>/request")
def request_book(book_id):
    user_id = current_user_id()
    if not user_id:
        return {"error": "Please log in"}, 401
    book = db.get_or_404(Book, book_id)
    if book.owner_id == user_id or book.status != "available":
        return {"error": "You cannot request this book"}, 400
    if BookRequest.query.filter_by(book_id=book_id, user_id=user_id, status="pending").first():
        return {"error": "Already requested"}, 409
    db.session.add(BookRequest(book_id=book_id, user_id=user_id))
    db.session.commit()
    return {"message": "Request sent"}, 201

@app.get("/api/requests")
def my_requests():
    user_id = current_user_id()
    if not user_id:
        return {"error": "Please log in"}, 401
    result = []
    for r in BookRequest.query.all():
        book = db.session.get(Book, r.book_id)
        incoming = book.owner_id == user_id
        if not incoming and r.user_id != user_id:
            continue
        item = {"id": r.id, "book_id": book.id, "title": book.title,
                "status": r.status, "incoming": incoming}
        if r.status == "accepted" and book.status == "taken" and r.user_id == receiver_id(book.id):
            other = db.session.get(User, r.user_id if incoming else book.owner_id)
            item["contact"] = other.email
        result.append(item)
    return result

@app.post("/api/requests/<int:request_id>/<action>")
def answer_request(request_id, action):
    r = db.get_or_404(BookRequest, request_id)
    book = db.session.get(Book, r.book_id)
    if book.owner_id != current_user_id():
        return {"error": "Not allowed"}, 403
    if action not in ("accept", "reject") or r.status != "pending":
        return {"error": "Invalid action"}, 400
    if action == "accept":
        BookRequest.query.filter_by(book_id=book.id, status="pending").update({"status": "rejected"})
        r.status, book.status = "accepted", "taken"
    else:
        r.status = "rejected"
    db.session.commit()
    return {"message": r.status}

# ---------- Book Journey ----------
@app.post("/api/books/<int:book_id>/journey")
def add_journey(book_id):
    user_id = current_user_id()
    book = db.get_or_404(Book, book_id)
    if not user_id or user_id not in (book.owner_id, receiver_id(book_id)):
        return {"error": "Not allowed"}, 403
    note = request.get_json().get("note", "").strip()
    if not note or len(note) > 300:
        return {"error": "Write a note of up to 300 characters"}, 400
    db.session.add(Journey(book_id=book_id, user_id=user_id, note=note))
    db.session.commit()
    return {"message": "Note added"}, 201

@app.get("/api/books/<int:book_id>/journey")
def get_journey(book_id):
    rows = (db.session.query(Journey, User).join(User, User.id == Journey.user_id)
            .filter(Journey.book_id == book_id).order_by(Journey.date).all())
    return [{"name": u.name, "city": u.city, "note": j.note,
             "date": j.date.isoformat()} for j, u in rows]