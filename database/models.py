from sqlalchemy import (
    Table,
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
    CheckConstraint,
    UniqueConstraint,
    Float,
    func
)

from sqlalchemy.dialects.postgresql import ARRAY

from database.db import metadata


# ==========================================
# USERS
# ==========================================

users = Table(
    "users",
    metadata,

    Column(
        "id",
        Integer,
        primary_key=True
    ),

    Column(
        "first_name",
        String(100),
        nullable=True
    ),

    Column(
        "last_name",
        String(100),
        nullable=True
    ),

    Column(
        "username",
        String(100),
        unique=True,
        nullable=False
    ),

    Column(
        "email",
        String(255),
        unique=True,
        nullable=False
    ),

    Column(
        "password",
        String(255),
        nullable=False
    ),

    Column(
        "phone",
        String(30),
        nullable=True
    ),

    Column(
        "age",
        Integer,
        nullable=True
    ),

    Column(
        "major",
        String(150),
        nullable=True
    ),

    Column(
        "created_at",
        DateTime,
        server_default=func.now(),
        nullable=False
    ),

    Column(
        "updated_at",
        DateTime,
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )
)


# ==========================================
# SKILLS
# ==========================================

skills = Table(
    "skills",
    metadata,

    Column(
        "id",
        Integer,
        primary_key=True
    ),

    Column(
        "name",
        String(100),
        unique=True,
        nullable=False
    ),

    Column(
        "description",
        Text,
        nullable=True
    ),

    Column(
        "created_at",
        DateTime,
        server_default=func.now(),
        nullable=False
    ),

    Column(
        "updated_at",
        DateTime,
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )
)


# ==========================================
# USER SKILLS
# ==========================================

user_skills = Table(
    "user_skills",
    metadata,

    Column(
        "id",
        Integer,
        primary_key=True
    ),

    Column(
        "user_id",
        Integer,
        ForeignKey(
            "users.id",
            ondelete="CASCADE"
        ),
        nullable=False
    ),

    Column(
        "skill_id",
        Integer,
        ForeignKey(
            "skills.id",
            ondelete="CASCADE"
        ),
        nullable=False
    ),

    Column(
        "proficiency_level",
        String(20),
        nullable=False
    ),

    Column(
        "created_at",
        DateTime,
        server_default=func.now(),
        nullable=False
    ),

    Column(
        "updated_at",
        DateTime,
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    ),

    CheckConstraint(
        "proficiency_level IN "
        "('beginner', 'intermediate', 'advanced')",
        name="check_proficiency_level"
    ),

    UniqueConstraint(
        "user_id",
        "skill_id",
        name="unique_user_skill"
    )
)


# ==========================================
# COURSES
# ==========================================

courses = Table(
    "courses",
    metadata,

    Column(
        "id",
        Integer,
        primary_key=True
    ),

    Column(
        "title",
        String(255),
        nullable=False
    ),

    Column(
        "description",
        Text,
        nullable=True
    ),

    Column(
        "instructor",
        String(150),
        nullable=True
    ),

    Column(
        "skill_requirements",
        Text,
        nullable=True
    ),

    Column(
        "created_at",
        DateTime,
        server_default=func.now(),
        nullable=False
    ),

    Column(
        "updated_at",
        DateTime,
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )
)


# ==========================================
# COURSE VECTORS
# ==========================================

course_vectors = Table(
    "course_vectors",
    metadata,

    Column(
        "id",
        Integer,
        primary_key=True
    ),

    Column(
        "course_id",
        Integer,
        ForeignKey(
            "courses.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        unique=True
    ),

    Column(
        "embedding_vector",
        ARRAY(Float),
        nullable=True
    ),

    Column(
        "created_at",
        DateTime,
        server_default=func.now(),
        nullable=False
    ),

    Column(
        "updated_at",
        DateTime,
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )
)