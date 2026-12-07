from fastapi import APIRouter, HTTPException
from sqlalchemy import text

from app.database.connection import engine
from app.schemas.organization import OrganizationResponse

router = APIRouter(
    prefix="/organizations",
    tags=["Organizations"],
)


@router.get("/", response_model=list[OrganizationResponse])
def get_organizations():
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        organization_id,
                        name,
                        description,
                        contact_email,
                        created_at
                    FROM organizations
                    ORDER BY name
                """)
            )

            return [
                dict(row)
                for row in result.mappings()
            ]

    except Exception as error:
        print(f"Error retrieving organizations: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve organizations.",
        ) from error


@router.get("/{organization_id}", response_model=OrganizationResponse)
def get_organization(organization_id: int):
    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        organization_id,
                        name,
                        description,
                        contact_email,
                        created_at
                    FROM organizations
                    WHERE organization_id = :organization_id
                """),
                {"organization_id": organization_id},
            )

            organization = result.mappings().first()

            if organization is None:
                raise HTTPException(
                    status_code=404,
                    detail="Organization not found.",
                )

            return dict(organization)

    except HTTPException:
        raise
    except Exception as error:
        print(f"Error retrieving organization: {error}")
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve organization.",
        ) from error
