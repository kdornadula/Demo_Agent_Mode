
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field
from typing import Optional
import logging

from config.db_connection import user_collection



# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(message)s')
logger = logging.getLogger(__name__)

app = FastAPI()

# Allow CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost", "http://localhost:8000", "http://127.0.0.1:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve the frontend static files from the `frontend` folder
app.mount("/static", StaticFiles(directory="frontend"), name="static")


@app.get("/", include_in_schema=False)
async def root():
    """Return the frontend index page."""
    return FileResponse("frontend/index.html")




class User(BaseModel):
    username: str
    first_name: str
    last_name: str
    email: EmailStr
    password: str
    phone_number: str

# For PATCH: all fields optional
class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    phone_number: Optional[str] = None

class UserInDB(User):
    id: str


def user_helper(user) -> dict:
    return {
        "id": str(user["_id"]),
        "username": user["username"],
        "first_name": user["first_name"],
        "last_name": user["last_name"],
        "email": user["email"],
        "password": user["password"],
        "phone_number": user["phone_number"]
    }



# Create

@app.post("/users/", response_model=UserInDB)
async def create_user(user: User):
    logger.info(f"Creating user: {user.username}")
    if await user_collection.find_one({"username": user.username}):
        logger.warning(f"User creation failed: {user.username} already exists")
        raise HTTPException(status_code=400, detail="Username already exists")
    user_dict = user.dict()
    result = await user_collection.insert_one(user_dict)
    new_user = await user_collection.find_one({"_id": result.inserted_id})
    logger.info(f"User created: {user.username}")
    return user_helper(new_user)


# Read all

@app.get("/users/", response_model=list[UserInDB])
async def list_users():
    logger.info("Listing all users")
    users = []
    async for user in user_collection.find():
        users.append(user_helper(user))
    logger.info(f"Returned {len(users)} users")
    return users


# Read one

@app.get("/users/{username}", response_model=UserInDB)
async def get_user(username: str):
    logger.info(f"Fetching user: {username}")
    user = await user_collection.find_one({"username": username})
    if user:
        logger.info(f"User found: {username}")
        return user_helper(user)
    logger.warning(f"User not found: {username}")
    raise HTTPException(status_code=404, detail="User not found")


# Update

# Full update (all fields required)

@app.put("/users/{username}", response_model=UserInDB)
async def update_user(username: str, updated_user: User):
    logger.info(f"Updating user: {username}")
    user = await user_collection.find_one({"username": username})
    if not user:
        logger.warning(f"Update failed: User not found: {username}")
        raise HTTPException(status_code=404, detail="User not found")
    await user_collection.update_one({"username": username}, {"$set": updated_user.dict()})
    updated = await user_collection.find_one({"username": username})
    logger.info(f"User updated: {username}")
    return user_helper(updated)

# Partial update (PATCH)

@app.patch("/users/{username}", response_model=UserInDB)
async def patch_user(username: str, user_update: UserUpdate):
    logger.info(f"Patching user: {username}")
    user = await user_collection.find_one({"username": username})
    if not user:
        logger.warning(f"Patch failed: User not found: {username}")
        raise HTTPException(status_code=404, detail="User not found")
    update_data = {k: v for k, v in user_update.dict(exclude_unset=True).items()}
    if not update_data:
        logger.warning(f"Patch failed: No fields provided for update for user: {username}")
        raise HTTPException(status_code=400, detail="No fields provided for update")
    await user_collection.update_one({"username": username}, {"$set": update_data})
    updated = await user_collection.find_one({"username": username})
    logger.info(f"User patched: {username}")
    return user_helper(updated)


# Delete

@app.delete("/users/{username}")
async def delete_user(username: str):
    logger.info(f"Deleting user: {username}")
    result = await user_collection.delete_one({"username": username})
    if result.deleted_count == 1:
        logger.info(f"User deleted: {username}")
        return {"message": "User deleted successfully"}
    logger.warning(f"Delete failed: User not found: {username}")
    raise HTTPException(status_code=404, detail="User not found")
