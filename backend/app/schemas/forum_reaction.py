from pydantic import BaseModel
from typing import Literal


class ForumReactionRequest(BaseModel):
    reaction: Literal[1, -1] | None