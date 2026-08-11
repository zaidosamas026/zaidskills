from datetime import datetime, timedelta, timezone
import math
import re

import jwt

from flask import (
    Flask,
    jsonify,
    request,
    redirect,
    send_from_directory
)

from sqlalchemy import (
    select,
    insert,
    or_
)

from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)

from config import Config
from database.db import engine

from database.models import (
    users,
    skills,
    user_skills,
    courses,
    course_vectors
)


# ==========================================
# FLASK APP
# ==========================================

app = Flask(__name__)
app.config.from_object(Config)


# ==========================================
# FRONTEND ROUTES - NO JINJA
# ==========================================


@app.route("/")
def home():
    return redirect("/login")


@app.route("/login")
def login_page():
    return send_from_directory(
        "templates",
        "login.html"
    )


@app.route("/register")
def register_page():
    return send_from_directory(
        "templates",
        "register.html"
    )


@app.route("/courses")
def courses_page():
    return send_from_directory(
        "templates",
        "courses.html"
    )


@app.route("/courses/<int:course_id>")
def course_details_page(course_id):
    return send_from_directory(
        "templates",
        "course-details.html"
    )


@app.route("/recommendations")
def recommendations_page():
    return send_from_directory(
        "templates",
        "recommendations.html"
    )


@app.route("/profile")
def profile_page():
    return send_from_directory(
        "templates",
        "profile.html"
    )


@app.route("/saved-courses")
def saved_courses_page():
    return send_from_directory(
        "templates",
        "saved-courses.html"
    )


# ==========================================
# JWT HELPERS
# ==========================================

def create_token(user_id):

    payload = {
        "user_id": user_id,

        "exp":
            datetime.now(
                timezone.utc
            )
            +
            timedelta(hours=24)
    }

    return jwt.encode(
        payload,
        app.config["SECRET_KEY"],
        algorithm="HS256"
    )


def get_current_user_id():

    auth_header = request.headers.get(
        "Authorization"
    )

    if not auth_header:
        return None

    parts = auth_header.split(" ")

    if (
        len(parts) != 2
        or parts[0].lower() != "bearer"
    ):
        return None

    try:

        payload = jwt.decode(
            parts[1],
            app.config["SECRET_KEY"],
            algorithms=["HS256"]
        )

        return payload.get(
            "user_id"
        )

    except (
        jwt.ExpiredSignatureError,
        jwt.InvalidTokenError
    ):
        return None


def get_optional_user_id():

    return get_current_user_id()


# ==========================================
# USER SKILLS HELPER
# ==========================================

def get_user_skills(
    conn,
    user_id
):

    if not user_id:
        return []

    return conn.execute(

        select(
            skills.c.name
        )

        .select_from(

            user_skills.join(
                skills,

                user_skills.c.skill_id
                ==
                skills.c.id
            )

        )

        .where(
            user_skills.c.user_id
            ==
            user_id
        )

    ).scalars().all()


# ==========================================
# VECTOR HELPERS
# ==========================================

VECTOR_SIZE = 32


def text_to_vector(text):

    vector = [0.0] * VECTOR_SIZE

    if not text:
        return vector

    words = re.findall(
        r"[a-zA-Z0-9+#]+",
        text.lower()
    )

    for word in words:

        index = (
            sum(
                ord(char)
                for char in word
            )
            %
            VECTOR_SIZE
        )

        vector[index] += 1.0

    length = math.sqrt(
        sum(
            value * value
            for value in vector
        )
    )

    if length > 0:

        vector = [
            value / length
            for value in vector
        ]

    return vector


def cosine_similarity(
    vector_a,
    vector_b
):

    if not vector_a or not vector_b:
        return 0.0

    if len(vector_a) != len(vector_b):
        return 0.0

    dot_product = sum(
        a * b
        for a, b
        in zip(
            vector_a,
            vector_b
        )
    )

    magnitude_a = math.sqrt(
        sum(
            value * value
            for value in vector_a
        )
    )

    magnitude_b = math.sqrt(
        sum(
            value * value
            for value in vector_b
        )
    )

    if (
        magnitude_a == 0
        or magnitude_b == 0
    ):
        return 0.0

    return (
        dot_product
        /
        (
            magnitude_a
            *
            magnitude_b
        )
    )


# ==========================================
# REGISTER
# POST /api/auth/register
# ==========================================

@app.route(
    "/api/auth/register",
    methods=["POST"]
)
def api_register():

    data = request.get_json(
        silent=True
    )

    if not data:

        return jsonify({
            "error":
                "Request body is required"
        }), 400


    first_name = data.get(
        "first_name"
    )

    last_name = data.get(
        "last_name"
    )

    username = data.get(
        "username"
    )

    email = data.get(
        "email"
    )

    password = data.get(
        "password"
    )

    phone = data.get(
        "phone"
    )

    age = data.get(
        "age"
    )

    major = data.get(
        "major"
    )

    user_skill_data = data.get(
        "skills",
        []
    )


    # ======================================
    # REQUIRED FIELDS
    # ======================================

    if (
        not first_name
        or not first_name.strip()
    ):

        return jsonify({
            "error":
                "First name is required"
        }), 400


    if (
        not last_name
        or not last_name.strip()
    ):

        return jsonify({
            "error":
                "Last name is required"
        }), 400


    if (
        not username
        or not username.strip()
    ):

        return jsonify({
            "error":
                "Username is required"
        }), 400


    if (
        not email
        or not email.strip()
    ):

        return jsonify({
            "error":
                "Email is required"
        }), 400


    if not password:

        return jsonify({
            "error":
                "Password is required"
        }), 400


    if (
        not major
        or not str(major).strip()
    ):

        return jsonify({
            "error":
                "Major is required"
        }), 400


    # ======================================
    # CLEAN DATA
    # ======================================

    first_name = (
        first_name.strip()
    )

    last_name = (
        last_name.strip()
    )

    username = (
        username.strip()
    )

    email = (
        email.lower().strip()
    )

    major = (
        str(major).strip()
    )


    # ======================================
    # NAME VALIDATION
    # ======================================

    if len(first_name) < 2:

        return jsonify({
            "error":
                "First name must contain at least 2 characters"
        }), 400


    if len(last_name) < 2:

        return jsonify({
            "error":
                "Last name must contain at least 2 characters"
        }), 400


    # ======================================
    # EMAIL VALIDATION
    # ======================================

    email_pattern = (
        r"^[^@\s]+@[^@\s]+\.[^@\s]+$"
    )

    if not re.match(
        email_pattern,
        email
    ):

        return jsonify({
            "error":
                "Please enter a valid email address"
        }), 400


    # ======================================
    # PASSWORD VALIDATION
    # ======================================

    password_pattern = (
        r"^(?=.*[a-z])"
        r"(?=.*[A-Z])"
        r"(?=.*\d)"
        r"(?=.*[^A-Za-z0-9])"
        r".{8,}$"
    )

    if not re.match(
        password_pattern,
        password
    ):

        return jsonify({
            "error":
                "Password must contain at least "
                "8 characters, uppercase, lowercase, "
                "number and symbol"
        }), 400


    # ======================================
    # AGE VALIDATION
    # ======================================

    try:

        age = int(age)

    except (
        TypeError,
        ValueError
    ):

        return jsonify({
            "error":
                "Age must be a number"
        }), 400


    if age < 12 or age > 70:

        return jsonify({
            "error":
                "Age must be between 12 and 70"
        }), 400


    # ======================================
    # PHONE VALIDATION
    # ======================================

    if not phone:

        return jsonify({
            "error":
                "Phone number is required"
        }), 400


    phone = str(phone).strip()

    if not re.match(
        r"^\+[0-9]{7,15}$",
        phone
    ):

        return jsonify({
            "error":
                "Invalid phone number"
        }), 400


    # ======================================
    # PASSWORD HASH
    # ======================================

    password_hash = (
        generate_password_hash(
            password
        )
    )


    try:

        with engine.begin() as conn:


            # ==================================
            # CHECK USERNAME
            # ==================================

            existing_username = (
                conn.execute(

                    select(
                        users.c.id
                    )

                    .where(
                        users.c.username
                        ==
                        username
                    )

                ).first()
            )


            if existing_username:

                return jsonify({
                    "error":
                        "Username already exists"
                }), 409


            # ==================================
            # CHECK EMAIL
            # ==================================

            existing_email = (
                conn.execute(

                    select(
                        users.c.id
                    )

                    .where(
                        users.c.email
                        ==
                        email
                    )

                ).first()
            )


            if existing_email:

                return jsonify({
                    "error":
                        "Email already exists"
                }), 409


            # ==================================
            # CREATE USER
            # ==================================

            result = conn.execute(

                insert(users)

                .values(

                    first_name=
                        first_name,

                    last_name=
                        last_name,

                    username=
                        username,

                    email=
                        email,

                    password=
                        password_hash,

                    phone=
                        phone,

                    age=
                        age,

                    major=
                        major
                )

                .returning(

                    users.c.id,
                    users.c.first_name,
                    users.c.last_name,
                    users.c.username,
                    users.c.email

                )
            )


            new_user = (
                result.fetchone()
            )


            user_id = (
                new_user.id
            )


            # ==================================
            # SAVE USER SKILLS
            # ==================================

            for skill_data in user_skill_data:


                if not isinstance(
                    skill_data,
                    dict
                ):
                    continue


                skill_name = (
                    skill_data.get(
                        "name"
                    )
                )


                proficiency = (
                    skill_data.get(
                        "proficiency_level",
                        "beginner"
                    )
                )


                if not skill_name:
                    continue


                skill_name = (
                    str(skill_name).strip()
                )


                if not skill_name:
                    continue


                if proficiency not in (
                    "beginner",
                    "intermediate",
                    "advanced"
                ):

                    proficiency = (
                        "beginner"
                    )


                existing_skill = (
                    conn.execute(

                        select(
                            skills.c.id
                        )

                        .where(
                            skills.c.name
                            ==
                            skill_name
                        )

                    ).first()
                )


                if existing_skill:

                    skill_id = (
                        existing_skill.id
                    )

                else:

                    skill_result = (
                        conn.execute(

                            insert(skills)

                            .values(
                                name=
                                    skill_name
                            )

                            .returning(
                                skills.c.id
                            )
                        )
                    )


                    skill_id = (
                        skill_result
                        .scalar_one()
                    )


                conn.execute(

                    insert(
                        user_skills
                    )

                    .values(

                        user_id=
                            user_id,

                        skill_id=
                            skill_id,

                        proficiency_level=
                            proficiency

                    )
                )


        # ======================================
        # TOKEN
        # ======================================

        token = (
            create_token(
                user_id
            )
        )


        return jsonify({

            "user": {

                "id":
                    user_id,

                "first_name":
                    new_user.first_name,

                "last_name":
                    new_user.last_name,

                "username":
                    new_user.username,

                "email":
                    new_user.email

            },

            "token":
                token

        }), 201


    except Exception as error:

        print(
            "REGISTER ERROR:",
            error
        )

        return jsonify({
            "error":
                "Registration failed"
        }), 500


# ==========================================
# LOGIN
# POST /api/auth/login
# ==========================================

@app.route(
    "/api/auth/login",
    methods=["POST"]
)
def api_login():

    data = request.get_json(
        silent=True
    )

    if not data:

        return jsonify({
            "error":
                "Request body is required"
        }), 400


    email = data.get(
        "email"
    )

    password = data.get(
        "password"
    )


    if not email or not password:

        return jsonify({
            "error":
                "Email and password are required"
        }), 400


    email = (
        email.lower().strip()
    )


    with engine.connect() as conn:

        user = (
            conn.execute(

                select(users)

                .where(
                    users.c.email
                    ==
                    email
                )

            )

            .mappings()

            .first()
        )


    if not user:

        return jsonify({
            "error":
                "Invalid email or password"
        }), 401


    if not check_password_hash(
        user["password"],
        password
    ):

        return jsonify({
            "error":
                "Invalid email or password"
        }), 401


    token = (
        create_token(
            user["id"]
        )
    )


    return jsonify({

        "user": {

            "id":
                user["id"],

            "first_name":
                user["first_name"],

            "last_name":
                user["last_name"],

            "username":
                user["username"],

            "email":
                user["email"]

        },

        "token":
            token

    }), 200


# ==========================================
# CURRENT USER
# GET /api/users/me
# ==========================================

@app.route(
    "/api/users/me",
    methods=["GET"]
)
def current_user():

    user_id = (
        get_current_user_id()
    )


    if not user_id:

        return jsonify({
            "error":
                "Unauthorized"
        }), 401


    with engine.connect() as conn:


        user = (
            conn.execute(

                select(

                    users.c.id,
                    users.c.first_name,
                    users.c.last_name,
                    users.c.username,
                    users.c.email,
                    users.c.phone,
                    users.c.age,
                    users.c.major,
                    users.c.created_at

                )

                .where(
                    users.c.id
                    ==
                    user_id
                )

            )

            .mappings()

            .first()
        )


        if not user:

            return jsonify({
                "error":
                    "User not found"
            }), 404


        skill_rows = (
            conn.execute(

                select(

                    skills.c.id,
                    skills.c.name,
                    skills.c.description,

                    user_skills
                        .c
                        .proficiency_level
                )

                .select_from(

                    user_skills.join(

                        skills,

                        user_skills.c.skill_id
                        ==
                        skills.c.id
                    )

                )

                .where(

                    user_skills.c.user_id
                    ==
                    user_id

                )

            )

            .mappings()

            .all()
        )


    return jsonify({

        "user": {

            "id":
                user["id"],

            "first_name":
                user["first_name"],

            "last_name":
                user["last_name"],

            "username":
                user["username"],

            "email":
                user["email"],

            "phone":
                user["phone"],

            "age":
                user["age"],

            "major":
                user["major"],

            "created_at":
                (
                    user[
                        "created_at"
                    ].isoformat()

                    if user[
                        "created_at"
                    ]

                    else None
                ),

            "skills": [

                {

                    "id":
                        skill["id"],

                    "name":
                        skill["name"],

                    "description":
                        skill[
                            "description"
                        ],

                    "proficiency_level":
                        skill[
                            "proficiency_level"
                        ]

                }

                for skill
                in skill_rows
            ]
        }

    }), 200


# ==========================================
# COURSE LIST
# GET /api/courses
# ==========================================

@app.route(
    "/api/courses",
    methods=["GET"]
)
def api_courses():

    q = request.args.get(
        "q",
        ""
    ).strip()


    skill = request.args.get(
        "skill",
        ""
    ).strip()


    instructor = request.args.get(
        "instructor",
        ""
    ).strip()


    sort = request.args.get(
        "sort",
        "relevance"
    ).strip().lower()


    try:

        page = int(
            request.args.get(
                "page",
                1
            )
        )


        limit = int(
            request.args.get(
                "limit",
                50
            )
        )

    except ValueError:

        return jsonify({
            "error":
                "page and limit must be numbers"
        }), 400


    if page < 1:
        page = 1


    if limit < 1:
        limit = 6


    if limit > 100:
        limit = 100


    user_id = (
        get_optional_user_id()
    )


    query = (
        select(courses)
    )


    # ======================================
    # SEARCH
    # ======================================

    if q:

        search = f"%{q}%"

        query = query.where(

            or_(

                courses.c.title.ilike(
                    search
                ),

                courses.c.description.ilike(
                    search
                ),

                courses.c.instructor.ilike(
                    search
                ),

                courses.c.skill_requirements.ilike(
                    search
                )

            )
        )


    # ======================================
    # SKILL FILTER
    # ======================================

    if skill:

        query = query.where(

            courses
                .c
                .skill_requirements
                .ilike(
                    f"%{skill}%"
                )
        )


    # ======================================
    # INSTRUCTOR FILTER
    # ======================================

    if instructor:

        query = query.where(

            courses
                .c
                .instructor
                .ilike(
                    f"%{instructor}%"
                )
        )


    # ======================================
    # SORT
    # ======================================

    if sort == "title":

        query = query.order_by(
            courses.c.title.asc()
        )


    elif sort == "instructor":

        query = query.order_by(
            courses.c.instructor.asc()
        )


    elif sort == "newest":

        query = query.order_by(
            courses.c.created_at.desc()
        )


    else:

        query = query.order_by(
            courses.c.id.asc()
        )


    offset = (
        page - 1
    ) * limit


    query = (
        query
        .limit(limit)
        .offset(offset)
    )


    with engine.connect() as conn:


        user_skill_names = (
            get_user_skills(
                conn,
                user_id
            )
        )


        rows = (
            conn.execute(
                query
            )

            .mappings()

            .all()
        )


    course_list = []


    for course in rows:


        requirements = (
            course[
                "skill_requirements"
            ]
            or ""
        ).lower()


        matched_skills = [

            user_skill

            for user_skill
            in user_skill_names

            if user_skill.lower()
            in requirements

        ]


        if user_skill_names:

            match_score = round(

                (
                    len(
                        matched_skills
                    )
                    /
                    len(
                        user_skill_names
                    )
                )
                * 100,

                2
            )

        else:

            match_score = None


        course_list.append({

            "id":
                course["id"],

            "title":
                course["title"],

            "description":
                course[
                    "description"
                ],

            "instructor":
                course[
                    "instructor"
                ],

            "skill_requirements":
                course[
                    "skill_requirements"
                ],

            "match_score":
                match_score,

            "matched_skills":
                matched_skills

        })


    if (
        sort == "relevance"
        and user_id
    ):

        course_list.sort(

            key=lambda item:
                item[
                    "match_score"
                ]
                or 0,

            reverse=True
        )


    return jsonify({

        "page":
            page,

        "limit":
            limit,

        "courses":
            course_list

    }), 200


# ==========================================
# COURSE DETAILS
# GET /api/courses/<course_id>
# ==========================================

@app.route(
    "/api/courses/<int:course_id>",
    methods=["GET"]
)
def api_course_details(course_id):

    user_id = (
        get_optional_user_id()
    )


    with engine.connect() as conn:


        course = (
            conn.execute(

                select(courses)

                .where(
                    courses.c.id
                    ==
                    course_id
                )

            )

            .mappings()

            .first()
        )


        if not course:

            return jsonify({
                "error":
                    "Course not found"
            }), 404


        user_skill_names = (
            get_user_skills(
                conn,
                user_id
            )
        )


        other_courses = (
            conn.execute(

                select(courses)

                .where(
                    courses.c.id
                    !=
                    course_id
                )

            )

            .mappings()

            .all()
        )


    requirements = (
        course[
            "skill_requirements"
        ]
        or ""
    ).lower()


    matched_skills = [

        user_skill

        for user_skill
        in user_skill_names

        if user_skill.lower()
        in requirements

    ]


    if user_skill_names:

        match_score = round(

            (
                len(
                    matched_skills
                )
                /
                len(
                    user_skill_names
                )
            )
            * 100,

            2
        )

    else:

        match_score = None


    current_skills = {

        item.strip().lower()

        for item in (
            course[
                "skill_requirements"
            ]
            or ""
        ).split(",")

        if item.strip()
    }


    related_courses = []


    for related in other_courses:


        related_skills = {

            item.strip().lower()

            for item in (
                related[
                    "skill_requirements"
                ]
                or ""
            ).split(",")

            if item.strip()
        }


        similarity_score = len(

            current_skills.intersection(
                related_skills
            )
        )


        if similarity_score > 0:

            related_courses.append({

                "id":
                    related["id"],

                "title":
                    related["title"],

                "description":
                    related[
                        "description"
                    ],

                "instructor":
                    related[
                        "instructor"
                    ],

                "skill_requirements":
                    related[
                        "skill_requirements"
                    ],

                "similarity_score":
                    similarity_score

            })


    related_courses.sort(

        key=lambda item:
            item[
                "similarity_score"
            ],

        reverse=True
    )


    return jsonify({

        "course": {

            "id":
                course["id"],

            "title":
                course["title"],

            "description":
                course[
                    "description"
                ],

            "instructor":
                course[
                    "instructor"
                ],

            "skill_requirements":
                course[
                    "skill_requirements"
                ],

            "match_score":
                match_score,

            "matched_skills":
                matched_skills
        },

        "related_courses":
            related_courses[:3]

    }), 200


# ==========================================
# RECOMMENDATIONS
# POST /api/recommend
# JWT REQUIRED
# ==========================================

@app.route(
    "/api/recommend",
    methods=["POST"]
)
def recommend_courses():

    user_id = (
        get_current_user_id()
    )


    if not user_id:

        return jsonify({
            "error":
                "Unauthorized"
        }), 401


    data = request.get_json(
        silent=True
    ) or {}


    override_skills = (
        data.get(
            "skills"
        )
    )


    try:

        limit = int(
            data.get(
                "limit",
                5
            )
        )

    except (
        ValueError,
        TypeError
    ):

        return jsonify({
            "error":
                "limit must be a number"
        }), 400


    if limit < 1:
        limit = 5


    if limit > 20:
        limit = 20


    with engine.begin() as conn:


        database_skills = (
            get_user_skills(
                conn,
                user_id
            )
        )


        # ==================================
        # OPTIONAL SKILLS OVERRIDE
        # ==================================

        if override_skills is not None:


            if not isinstance(
                override_skills,
                list
            ):

                return jsonify({
                    "error":
                        "skills must be a list"
                }), 400


            selected_skills = []


            for item in override_skills:


                if isinstance(
                    item,
                    str
                ):

                    clean_name = (
                        item.strip()
                    )

                    if clean_name:

                        selected_skills.append(
                            clean_name
                        )


                elif isinstance(
                    item,
                    dict
                ):

                    skill_name = (
                        item.get(
                            "name"
                        )
                    )

                    if skill_name:

                        selected_skills.append(

                            str(
                                skill_name
                            ).strip()
                        )


        else:

            selected_skills = list(
                database_skills
            )


        if not selected_skills:

            return jsonify({
                "error":
                    "User has no skills"
            }), 400


        # ==================================
        # USER VECTOR
        # ==================================

        user_text = " ".join(
            selected_skills
        )


        user_vector = (
            text_to_vector(
                user_text
            )
        )


        # ==================================
        # COURSES
        # ==================================

        course_rows = (
            conn.execute(
                select(courses)
            )

            .mappings()

            .all()
        )


        recommendations = []


        for course in course_rows:


            # ==============================
            # COURSE VECTOR
            # ==============================

            vector_row = (
                conn.execute(

                    select(
                        course_vectors
                            .c
                            .embedding_vector
                    )

                    .where(
                        course_vectors
                            .c
                            .course_id
                        ==
                        course["id"]
                    )

                ).first()
            )


            if (
                vector_row
                and
                vector_row.embedding_vector
            ):

                course_vector = (
                    vector_row.embedding_vector
                )


            else:


                course_text = " ".join([

                    course[
                        "title"
                    ]
                    or "",

                    course[
                        "description"
                    ]
                    or "",

                    course[
                        "instructor"
                    ]
                    or "",

                    course[
                        "skill_requirements"
                    ]
                    or ""

                ])


                course_vector = (
                    text_to_vector(
                        course_text
                    )
                )


                conn.execute(

                    insert(
                        course_vectors
                    )

                    .values(

                        course_id=
                            course["id"],

                        embedding_vector=
                            course_vector

                    )
                )


            # ==============================
            # SIMILARITY
            # ==============================

            similarity = (
                cosine_similarity(
                    user_vector,
                    course_vector
                )
            )


            similarity_percent = (
                round(
                    similarity * 100,
                    2
                )
            )


            requirements = (
                course[
                    "skill_requirements"
                ]
                or ""
            ).lower()


            matched_skills = [

                skill_name

                for skill_name
                in selected_skills

                if skill_name.lower()
                in requirements

            ]


            # ==============================
            # EXPLANATION
            # ==============================

            if matched_skills:

                explanation = (

                    "Matches your skills: "
                    +
                    ", ".join(
                        matched_skills
                    )
                )

            else:

                explanation = (
                    "Recommended based on "
                    "similar course content"
                )


            recommendations.append({

                "course": {

                    "id":
                        course["id"],

                    "title":
                        course[
                            "title"
                        ],

                    "description":
                        course[
                            "description"
                        ],

                    "instructor":
                        course[
                            "instructor"
                        ],

                    "skill_requirements":
                        course[
                            "skill_requirements"
                        ]

                },

                "similarity_score":
                    similarity_percent,

                "matched_skills":
                    matched_skills,

                "explanation":
                    explanation

            })


    recommendations.sort(

        key=lambda item:
            item[
                "similarity_score"
            ],

        reverse=True
    )


    return jsonify({

        "user_id":
            user_id,

        "skills_used":
            selected_skills,

        "recommendations":
            recommendations[
                :limit
            ]

    }), 200


# ==========================================
# RUN
# ==========================================

if __name__ == "__main__":
    app.run(
        debug=True
    )