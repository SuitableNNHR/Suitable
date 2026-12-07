from sqlalchemy import text
from sqlalchemy.exc import IntegrityError

from app.database.connection import engine


class MembershipError(Exception):
    pass


class UserNotFoundError(MembershipError):
    pass


class OrganizationNotFoundError(MembershipError):
    pass


class DuplicateMembershipError(MembershipError):
    pass

class MembershipNotFoundError(MembershipError):
    pass

class MembershipForbiddenError(MembershipError):
    pass

def join_organization(user_id: int, organization_id: int):
    try:
        with engine.begin() as connection:

            # Verify the user exists.
            user = connection.execute(
                text("""
                    SELECT user_id
                    FROM users
                    WHERE user_id = :user_id
                """),
                {"user_id": user_id}
            ).first()

            if user is None:
                raise UserNotFoundError("User not found.")

            # Verify the organization exists.
            organization = connection.execute(
                text("""
                    SELECT organization_id
                    FROM organizations
                    WHERE organization_id = :organization_id
                """),
                {"organization_id": organization_id}
            ).first()

            if organization is None:
                raise OrganizationNotFoundError(
                    "Organization not found."
                )

            # Check for an existing membership.
            existing = connection.execute(
                text("""
                    SELECT membership_id
                    FROM memberships
                    WHERE user_id = :user_id
                      AND organization_id = :organization_id
                """),
                {
                    "user_id": user_id,
                    "organization_id": organization_id
                }
            ).first()

            if existing is not None:
                raise DuplicateMembershipError(
                    "User is already a member of this organization."
                )

            # Create membership with the default Member role.
            result = connection.execute(
                text("""
                    INSERT INTO memberships (
                        user_id,
                        organization_id,
                        position
                    )
                    VALUES (
                        :user_id,
                        :organization_id,
                        'Member'
                    )
                    RETURNING
                        membership_id,
                        user_id,
                        organization_id,
                        position,
                        joined_at
                """),
                {
                    "user_id": user_id,
                    "organization_id": organization_id
                }
            )

            return dict(result.mappings().one())

    except IntegrityError as error:
        if getattr(error.orig, "sqlstate", None) == "23505":
            raise DuplicateMembershipError(
                "User is already a member of this organization."
            ) from error

        raise

def leave_organization(user_id: int, membership_id: int):
    with engine.begin() as connection:

        # Find the membership.
        result = connection.execute(
            text("""
                SELECT
                    membership_id,
                    user_id,
                    organization_id,
                    position
                FROM memberships
                WHERE membership_id = :membership_id
                FOR UPDATE
            """),
            {"membership_id": membership_id}
        )

        membership = result.mappings().first()

        # Check whether the membership exists.
        if membership is None:
            raise MembershipNotFoundError(
                "Membership not found."
            )

        # Verify ownership.
        if membership["user_id"] != user_id:
            raise MembershipForbiddenError(
                "You cannot remove another user's membership."
            )

        # Protect leadership positions.
        if membership["position"].lower() != "member":
            raise MembershipError(
                "Leadership positions must be transferred before leaving."
            )

        # Delete the membership.
        deleted = connection.execute(
            text("""
                DELETE FROM memberships
                WHERE membership_id = :membership_id
                  AND user_id = :user_id
                RETURNING membership_id
            """),
            {
                "membership_id": membership_id,
                "user_id": user_id
            }
        ).first()

        if deleted is None:
            raise MembershipNotFoundError(
                "Membership could not be removed."
            )

        return {
            "message": "Successfully left organization.",
            "membership_id": membership_id,
            "user_id": user_id
        }
