from motor.motor_asyncio import AsyncIOMotorClient

MONGO_DETAILS = "mongodb://root:example@localhost:27017"

client = AsyncIOMotorClient(MONGO_DETAILS)
db = client.user_db
user_collection = db.get_collection("users")
