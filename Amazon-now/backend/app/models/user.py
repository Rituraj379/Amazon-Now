from pydantic import BaseModel, Field
from typing import List, Optional

class UserProfile(BaseModel):
    id: str
    name: str
    role: str
    buying_habits: str
    # 🔍 Add session tracking properties
    recent_searches: List[str] = Field(default_factory=list)
    recent_orders: List[str] = Field(default_factory=list)