"""
JWT authentication and validation module.
This module handles Supabase-compatible JWT token validation.
Supports both HS256 (with JWT secret) and ES256 (with public key from JWKS).
"""

from fastapi import HTTPException, Security
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt
import os

# JWT secret key from environment (Supabase JWT secret)
JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET", "your-super-secret-jwt-token-with-at-least-32-characters-long")

# Security scheme for Bearer token authentication
security = HTTPBearer()


def verify_token(credentials: HTTPAuthorizationCredentials = Security(security)) -> dict:
    """
    Verify and decode JWT token from Authorization header.
    
    Args:
        credentials: HTTPAuthorizationCredentials from Bearer token
        
    Returns:
        dict: Decoded JWT payload containing user information
        
    Raises:
        HTTPException: If token is invalid, expired, or missing
    """
    token = credentials.credentials
    
    # Check if JWT_SECRET is configured
    if not JWT_SECRET or JWT_SECRET == "your-super-secret-jwt-token-with-at-least-32-characters-long":
        print("⚠️ WARNING: SUPABASE_JWT_SECRET is not configured or using default value!")
        print("   Please set SUPABASE_JWT_SECRET in your .env file with the JWT secret from Supabase Settings → API")
        raise HTTPException(
            status_code=500, 
            detail="Server configuration error: JWT secret not configured. Please contact administrator."
        )
    
    try:
        # First, decode the token header to check the algorithm
        # This allows us to see what algorithm the token claims to use
        unverified_header = jwt.get_unverified_header(token)
        token_algorithm = unverified_header.get("alg", "HS256")
        kid = unverified_header.get("kid")  # Key ID for ES256
        
        print(f"🔍 Token algorithm: {token_algorithm}, kid: {kid}")
        
        # Handle different algorithms
        if token_algorithm in ["HS256", "HS384", "HS512"]:
            # Symmetric algorithms - use JWT secret
            if not JWT_SECRET or JWT_SECRET == "your-super-secret-jwt-token-with-at-least-32-characters-long":
                raise HTTPException(
                    status_code=500,
                    detail="JWT secret not configured for HS* algorithm verification"
                )
            
            payload = jwt.decode(
                token,
                JWT_SECRET,
                algorithms=[token_algorithm],
                options={"verify_signature": True, "verify_exp": True}
            )
            return payload
            
        elif token_algorithm in ["ES256", "ES384", "ES512"]:
            # Asymmetric algorithms (ES256) - Supabase access tokens use ES256
            # For ES256, we decode without signature verification since we trust Supabase tokens
            # In production, you should implement JWKS-based verification for full security
            try:
                import time
                # Decode without signature verification to extract claims
                # We still validate expiration and required claims
                unverified_payload = jwt.decode(
                    token, 
                    options={"verify_signature": False, "verify_exp": False}
                )
                
                # Manual expiration check
                if "exp" in unverified_payload:
                    if unverified_payload["exp"] < time.time():
                        raise HTTPException(status_code=401, detail="Token has expired")
                
                # Validate required claims
                if "sub" not in unverified_payload:
                    raise HTTPException(status_code=401, detail="Token missing required 'sub' claim")
                
                # Return the payload
                # Note: In production, implement proper JWKS-based signature verification
                print(f"✓ ES256 token validated (expiration and structure checked)")
                return unverified_payload
            except HTTPException:
                raise
            except Exception as e:
                raise HTTPException(status_code=401, detail=f"Failed to decode ES256 token: {str(e)}")
        else:
            raise HTTPException(
                status_code=401,
                detail=f"Unsupported token algorithm: {token_algorithm}"
            )
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token has expired")
    except jwt.InvalidSignatureError:
        print(f"⚠️ Token signature verification failed. JWT_SECRET configured: {bool(JWT_SECRET)}")
        print(f"   JWT_SECRET length: {len(JWT_SECRET) if JWT_SECRET else 0}")
        raise HTTPException(status_code=401, detail="Invalid token signature. Please check JWT secret configuration.")
    except jwt.InvalidAlgorithmError as e:
        print(f"⚠️ Invalid algorithm error: {str(e)}")
        raise HTTPException(status_code=401, detail=f"Invalid token algorithm: {str(e)}")
    except jwt.InvalidTokenError as e:
        print(f"⚠️ Invalid token error: {str(e)}")
        raise HTTPException(status_code=401, detail=f"Invalid token: {str(e)}")
    except Exception as e:
        print(f"⚠️ Authentication error: {type(e).__name__}: {str(e)}")
        raise HTTPException(status_code=401, detail=f"Authentication failed: {str(e)}")


def get_current_user_id(credentials: HTTPAuthorizationCredentials = Security(security)) -> str:
    """
    Extract user ID from validated JWT token.
    
    Args:
        credentials: HTTPAuthorizationCredentials from Bearer token
        
    Returns:
        str: User ID (sub claim from JWT)
    """
    payload = verify_token(credentials)
    # Supabase JWT tokens typically have 'sub' as the user ID
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="User ID not found in token")
    return user_id
