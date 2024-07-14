import { Request } from 'express';
import { Document } from 'mongoose';
import { IUser } from '../models/user.Schema'; // Adjust the path to your IUser interface or type

declare module 'express-serve-static-core' {
    interface Request {
        user?: IUser & Document; // Adjust based on how your User type is defined
    }
}
