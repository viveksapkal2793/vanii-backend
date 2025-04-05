import mongoose from "mongoose";
import { DB_NAME } from "../constant.js"

const connectDB = async () => {
    try {
        console.log(DB_NAME);
        const connectionInstance = await mongoose.connect(process.env.MONGODB_URI || "", {
            dbName: DB_NAME
        });
        
        console.log("MongoDb connected successfully", connectionInstance.connection.host);
    } catch (error) {
        console.error("Error in database connection:", error instanceof mongoose.Error);
        process.exit(1);
    }
};

export { connectDB };
