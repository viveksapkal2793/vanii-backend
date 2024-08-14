import { Request } from 'express';
import { Document } from 'mongoose';
import { IUser } from '../models/user.Schema'; 

declare module 'express-serve-static-core' {
    interface Request {
        user?: IUser & Document; 
    }
}
