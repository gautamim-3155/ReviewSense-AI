from app.database import client, check_database_connection

try:
    check_database_connection()
    print("MongoDB connected successfully!")
    print("ReviewSense AI database is ready.")

except Exception as error:
    print("MongoDB connection failed!")
    print("Error:", error)

finally:
    client.close()