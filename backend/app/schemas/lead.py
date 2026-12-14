from pydantic import BaseModel


class LeadCreate(BaseModel):
    name: str
    phone: str
    email: str = ""
    url: str = ""
    service: str = ""
    budget: str = ""
    city: str = ""
    source: str = "Website"
