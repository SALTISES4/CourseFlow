from decimal import Decimal
from typing import Annotated

from pydantic import Field, PlainSerializer, WithJsonSchema


def _credit_as_json_number(value: Decimal) -> int | float:
    # Existing project snapshot fingerprints encode whole credits as JSON integers.
    if value == value.to_integral_value():
        return int(value)
    return float(value)


CreditNumber = Annotated[
    Decimal,
    WithJsonSchema({"type": "number"}),
    PlainSerializer(_credit_as_json_number),
]

CreditAmount = Annotated[
    Decimal,
    Field(ge=0, max_digits=10, decimal_places=2),
    WithJsonSchema(
        {"type": "number", "minimum": 0, "maximum": 99_999_999.99, "multipleOf": 0.01}
    ),
    PlainSerializer(_credit_as_json_number, when_used="json"),
]
