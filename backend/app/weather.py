"""
Weather API routes and endpoints.
This module handles weather-related API requests.
Protected endpoint - requires JWT authentication.
"""

from fastapi import APIRouter, HTTPException, Query, Depends
from typing import Optional
import os
from .auth import verify_token

# Optional import for external weather API calls
try:
    import httpx
    HTTPX_AVAILABLE = True
except ImportError:
    HTTPX_AVAILABLE = False

router = APIRouter(prefix="/api/weather", tags=["weather"])

# External weather API key (stored in environment variables - never commit)
WEATHER_API_KEY = os.getenv("WEATHER_API_KEY", None)


async def fetch_weather_from_api(city: str, units: str = "metric") -> dict:
    """
    Fetch weather data from OpenWeatherMap API.
    Falls back to placeholder data if API key is not configured.
    
    Args:
        city: City name to get weather for
        units: Temperature units (metric or imperial)
        
    Returns:
        dict: Weather information including temperature, conditions, etc.
    """
    # If weather API key is configured and httpx is available, call OpenWeatherMap API
    if WEATHER_API_KEY and HTTPX_AVAILABLE:
        try:
            print(f"🌤️  Fetching real weather data for '{city}' from OpenWeatherMap API...")
            base_url = "https://api.openweathermap.org/data/2.5/weather"
            params = {
                "q": city,
                "appid": WEATHER_API_KEY,
                "units": units,  # OpenWeatherMap supports "metric" and "imperial"
            }
            
            async with httpx.AsyncClient() as client:
                response = await client.get(base_url, params=params, timeout=10.0)
                response.raise_for_status()
                data = response.json()
                print(f"✓ Successfully fetched weather data for {data.get('name', city)}")
                
                # Extract weather condition (main weather type)
                condition = data["weather"][0]["main"].lower()
                
                # Convert condition to more user-friendly format
                condition_map = {
                    "clear": "sunny",
                    "clouds": "cloudy",
                    "rain": "rainy",
                    "drizzle": "rainy",
                    "thunderstorm": "stormy",
                    "snow": "snowy",
                    "mist": "foggy",
                    "fog": "foggy",
                    "haze": "hazy",
                }
                condition = condition_map.get(condition, condition)
                
                # Wind speed conversion
                # OpenWeatherMap returns wind speed in m/s for metric, mph for imperial
                wind_speed = data.get("wind", {}).get("speed", 0)
                if units == "metric":
                    # Convert m/s to km/h (multiply by 3.6)
                    wind_speed = round(wind_speed * 3.6)
                else:
                    # Already in mph for imperial
                    wind_speed = round(wind_speed)
                
                return {
                    "city": data["name"],
                    "temperature": round(data["main"]["temp"]),
                    "units": units,
                    "condition": condition,
                    "description": data["weather"][0]["description"],
                    "humidity": data["main"]["humidity"],
                    "wind_speed": wind_speed
                }
        except httpx.HTTPStatusError as e:
            print(f"⚠️  OpenWeatherMap API error: {e.response.status_code}")
            if e.response.status_code == 404:
                print(f"   City '{city}' not found in OpenWeatherMap database")
                raise HTTPException(status_code=404, detail=f"City '{city}' not found")
            elif e.response.status_code == 401:
                error_data = e.response.json() if e.response.headers.get("content-type", "").startswith("application/json") else {}
                error_message = error_data.get("message", "Invalid API key")
                print(f"   ⚠️  Invalid OpenWeatherMap API key: {error_message}")
                print(f"   Check your WEATHER_API_KEY in .env file")
                raise HTTPException(
                    status_code=500, 
                    detail=f"Invalid OpenWeatherMap API key. Please check your WEATHER_API_KEY configuration. Error: {error_message}"
                )
            else:
                error_data = e.response.json() if e.response.headers.get("content-type", "").startswith("application/json") else {}
                error_message = error_data.get("message", "Weather API error")
                print(f"   Error: {error_message}")
                raise HTTPException(status_code=500, detail=f"Weather API error: {error_message}")
        except httpx.TimeoutException:
            print(f"⚠️  OpenWeatherMap API request timed out for '{city}'")
            raise HTTPException(status_code=500, detail="Weather API request timed out. Please try again.")
        except Exception as e:
            print(f"⚠️  Exception fetching weather for '{city}': {type(e).__name__}: {str(e)}")
            import traceback
            traceback.print_exc()
            raise HTTPException(status_code=500, detail=f"Failed to fetch weather: {str(e)}")
    
    # Placeholder data (used when API key is not configured or API call failed)
    # This allows development without external API dependency
    if not WEATHER_API_KEY:
        print(f"⚠️  WEATHER_API_KEY not configured, using placeholder data for '{city}'")
    elif not HTTPX_AVAILABLE:
        print(f"⚠️  httpx not available, using placeholder data for '{city}'")
    else:
        print(f"⚠️  Using placeholder data for '{city}' (API call may have failed)")
    
    return {
        "city": city,
        "temperature": 22,
        "units": units,
        "condition": "sunny",
        "description": "Clear sky",
        "humidity": 65,
        "wind_speed": 10
    }


@router.get("")
async def get_weather(
    city: str = Query(..., description="City name to get weather for"),
    units: Optional[str] = Query("metric", description="Temperature units (metric/imperial)"),
    _token: dict = Depends(verify_token)  # Protected: JWT required
):
    """
    Get weather information for a specific city.
    
    **Protected Endpoint** - Requires JWT authentication via Authorization header:
    Authorization: Bearer <token>
    
    Args:
        city: Name of the city (e.g., "Kochi", "Bangalore", "Dubai")
        units: Temperature units (metric or imperial)
        _token: Validated JWT token (automatically verified by verify_token dependency)
        
    Returns:
        dict: Weather information including:
            - city: City name
            - temperature: Temperature value
            - units: Temperature units (metric/imperial)
            - condition: Weather condition (e.g., "sunny", "rainy", "cloudy")
            - description: Detailed weather description
            - humidity: Humidity percentage
            - wind_speed: Wind speed (km/h for metric, mph for imperial)
        
    Raises:
        HTTPException: 
            - 400: If city name is empty or invalid
            - 401: If JWT token is missing, invalid, or expired
            - 404: If city is not found in weather API
            - 500: If weather API error occurs
    """
    # Validation: Handle empty input gracefully
    if not city or not city.strip():
        raise HTTPException(status_code=400, detail="City name cannot be empty")
    
    city = city.strip()
    
    # Fetch weather data from external API
    # Backend calls external weather API (API key kept secure in backend)
    # Frontend never directly calls weather API
    weather_data = await fetch_weather_from_api(city, units)
    
    return weather_data
