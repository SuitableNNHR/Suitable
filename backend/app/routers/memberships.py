from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from app.database.connection import engine

from fastapi import Depends

from app.schemas.membership import (
    MembershipCreate,
    MembershipResponse,
    MembershipLeaveResponse,
)

from app.security.auth import (
    get_current_user,
    AuthenticatedUser,
)

from app.services.membership_service import (
    join_organization,
    leave_organization,
    MembershipError,
    UserNotFoundError,
    OrganizationNotFoundError,
    DuplicateMembershipError,
    MembershipNotFoundError,
    MembershipForbiddenError,
)

router = APIRouter(
    prefix="/memberships",
    tags=["Memberships"],
)

@router.get("/", response_model=list[MembershipResponse])
def get_memberships(
    organization_id: int | None = None,
    user: AuthenticatedUser = Depends(get_current_user),
):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        membership_id,
                        user_id,
                        organization_id,
                        position,
                        joined_at
                    FROM memberships
                    WHERE user_id = :user_id
                    AND (
                        CAST(:organization_id AS INTEGER) IS NULL
                        OR organization_id = :organization_id
                    )
                    ORDER BY joined_at DESC
                """),
                {
                    "user_id": user.user_id,
                    "organization_id": organization_id,
                },
            )

            return [
                dict(row)
                for row in result.mappings()
            ]

    except Exception as error:
        print(f"Error retrieving memberships: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve memberships.",
        ) from error

@router.get(
    "/{membership_id}",
    response_model=MembershipResponse,
)
def get_membership(
    membership_id: int,
    user: AuthenticatedUser = Depends(get_current_user),
):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        membership_id,
                        user_id,
                        organization_id,
                        position,
                        joined_at
                    FROM memberships
                    WHERE membership_id = :membership_id
                      AND user_id = :user_id
                """),
                {
                    "membership_id": membership_id,
                    "user_id": user.user_id,
                },
            )

            membership = result.mappings().first()

            if membership is None:
                raise HTTPException(
                    status_code=404,
                    detail="Membership not found.",
                )

            return dict(membership)

    except HTTPException:
        raise

    except Exception as error:
        print(f"Error retrieving membership: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve membership.",
        ) from error

@router.post(
    "/",
    response_model=MembershipResponse,
    status_code=201
)
def post_membership(
    request: MembershipCreate,
    user: AuthenticatedUser = Depends(get_current_user)
):
    try:
        return join_organization(
            user_id=user.user_id,
            organization_id=request.organization_id
        )

    except (UserNotFoundError, OrganizationNotFoundError) as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    except DuplicateMembershipError as error:
        raise HTTPException(
            status_code=409,
            detail=str(error)
        ) from error

@router.delete(
    "/{membership_id}",
    response_model=MembershipLeaveResponse
)
def delete_membership(
    membership_id: int,
    user: AuthenticatedUser = Depends(get_current_user)
):
    try:
        return leave_organization(
            user_id=user.user_id,
            membership_id=membership_id
        )

    except MembershipNotFoundError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    except MembershipForbiddenError as error:
        raise HTTPException(
            status_code=403,
            detail=str(error)
        ) from error

    except MembershipError as error:
        raise HTTPException(
            status_code=409,
            detail=str(error)
        ) from error
