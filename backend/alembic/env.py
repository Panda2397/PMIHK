from logging.config import fileConfig

from sqlalchemy import engine_from_config
from sqlalchemy import pool

from alembic import context

from app.models.user import User
from app.models.building import Building
from app.models.building_block import BuildingBlock
from app.models.issue import Issue
from app.models.forum import ForumPost
from app.models.forum_reply import ForumReply
from app.models.forum_reaction import ForumPostReaction, ForumReplyReaction
from app.models.issue_reply import IssueReply
from app.models.issue_confirmation import IssueConfirmation
from app.models.shelter import Shelter
from app.models.shelter_resource import ShelterResource
from app.models.shelter_supply_offer import ShelterSupplyOffer
from app.models.app_status import AppStatus
from app.models.emergency_incident import EmergencyIncident
from app.models.emergency_status import EmergencyStatus
from app.models.emergency_status_history import EmergencyStatusHistory
from app.models.alert import Alert
from app.models.notification_token import NotificationToken

from app.core.database import Base

target_metadata = Base.metadata

import os
from dotenv import load_dotenv


# this is the Alembic Config object, which provides
# access to the values within the .ini file in use.
config = context.config

# Interpret the config file for Python logging.
# This line sets up loggers basically.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# add your model's MetaData object here
# for 'autogenerate' support
# from myapp import mymodel
# target_metadata = mymodel.Base.metadata

# other values from the config, defined by the needs of env.py,
# can be acquired:
# my_important_option = config.get_main_option("my_important_option")
# ... etc.

load_dotenv()

config.set_main_option("sqlalchemy.url", os.getenv("DATABASE_URL"))


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode.

    This configures the context with just a URL
    and not an Engine, though an Engine is acceptable
    here as well.  By skipping the Engine creation
    we don't even need a DBAPI to be available.

    Calls to context.execute() here emit the given string to the
    script output.

    """
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode.

    In this scenario we need to create an Engine
    and associate a connection with the context.

    """
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection, target_metadata=target_metadata
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
