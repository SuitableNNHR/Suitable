import pytest
from datetime import datetime
from pydantic import ValidationError

from app.schemas.rsvp import RSVPResponse
from app.schemas.membership import MembershipResponse

# Test RSVP status normalization.
@pytest.mark.parametrize(
    "status, expected",
    [
        ("Going", "going"),
        ("Interested", "interested"),
        ("going", "going"),
        ("interested", "interested"),
        ("GOING", "going"),
        (" Going ", "going"),
    ]
)
def test_rsvp_status_normalization(status, expected):
    response = RSVPResponse(
        rsvp_id=1,
        user_id=1,
        event_id=1,
        status=status,
        created_at=datetime.now()
    )

    assert response.status == expected

# Test rejection of invalid RSVP statuses.
def test_invalid_rsvp_status():
    with pytest.raises(ValidationError):
        RSVPResponse(
            rsvp_id=1,
            user_id=1,
            event_id=1,
            status="invalid",
            created_at=datetime.now()
        )

# Test valid membership response.
def test_membership_response():
    response = MembershipResponse(
        membership_id=1,
        user_id=1,
        organization_id=1,
        position="Member",
        joined_at=datetime.now()
    )

    assert response.membership_id == 1
    assert response.user_id == 1
    assert response.organization_id == 1
    assert response.position == "Member"
