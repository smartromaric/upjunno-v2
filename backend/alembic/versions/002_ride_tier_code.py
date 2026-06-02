"""Ajoute tier_code sur rides.

Revision ID: 002
Revises: 001
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "002"
down_revision: Union[str, None] = "001"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("rides", sa.Column("tier_code", sa.String(32), server_default="eco", nullable=False))


def downgrade() -> None:
    op.drop_column("rides", "tier_code")
