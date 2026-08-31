from pydantic import BaseModel, Field


class ImageData(BaseModel):
    image: str = Field(..., description="Base64-encoded image")
    dict_of_vars: dict = Field(
        default_factory=dict, description="User-defined variables"
    )
    text_input: str = Field(default="", description="Additional input")
