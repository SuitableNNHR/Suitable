from fastapi import Depends, HTTPException, status

from app.security.auth import (
    get_current_user,
    AuthenticatedUser,
)

def require_roles(*allowed_roles: str):

    def check_role(
        user: AuthenticatedUser = Depends(get_current_user)
    ) -> AuthenticatedUser:

        if user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions."
            )

        return user

    return check_role
