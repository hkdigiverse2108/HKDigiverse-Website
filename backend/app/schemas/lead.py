from pydantic import BaseModel


class LeadCreate(BaseModel):
    name: str
    phone: str
    email: str = ""
    url: str = ""
    service: str = ""
    budget: str = ""
    city: str = ""
    company: str = ""
    message: str = ""
    source: str = "Website"


class RemarkCreate(BaseModel):
    text: str
    status: str = ""
