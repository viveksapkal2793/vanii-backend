import { Request, Response } from "express";
import ApiResponse from "../utils/apiResponse.js";
import { User } from "../models/user.Schema.js";
import { createRoom, performRoomOperations } from "../livekit/createRoom.js";
import ApiError from "../utils/apiError.js";
import { AccessToken, Room } from "livekit-server-sdk";
import { roomService } from "../livekit/configure.js";
import classRoomSchema from "../schema/classroomSchema.js";
import { Session, ISession } from "../models/session.Schema.js";

const requestRoom = async(req : Request, res : Response) => {
    try {
        const userId : string = req?.user?._id
        const { continueSession, sessionId: existingSessionId } = req.body || {};

        if(!userId) {
            return res.status(200).json(
                new ApiResponse(400,{},"You are not authorized to create a room")
            )
        }
        const user = await User.findById(userId)
        if(!user) {
            return res.status(200).json(
                new ApiResponse(400,{},"You are not authorized to create a room")
            )
        }

        let session: ISession;
        let metadata: any;

        if (continueSession && existingSessionId) {
            // Continue with existing session
            console.log(`Continuing with existing session: ${existingSessionId}`);

            const existingSession = await Session.findById(existingSessionId);
            if (!existingSession || existingSession.userId !== userId.toString()) {
                return res.status(404).json(
                    new ApiResponse(404, {}, "Session not found or unauthorized")
                );
            }

            // Use the existing session regardless of status
            session = existingSession;

            // Update session status to active if it's not already
            if (session.status !== 'active') {
                session.status = 'active';
                await session.save();
            }
        } else {
            // Create a completely new session
            session = await Session.create({
                userId: userId.toString(),
                sessionType: "learning",
                startTime: new Date(),
                status: "active",
                chatHistory: [],
                feedback: []
            }) as ISession;
        }

        if (!session._id) {
            throw new Error("Failed to create session");
        }

        const sessionId : string = session._id.toString();
        metadata = {
            userId: userId.toString(),
            sessionId: sessionId
        }

        const {room, token} : {room : Room , token : AccessToken} = await createRoom(session._id?.toString() || "", metadata);

        // Update session with room name
        session.roomName = room.name;
        await session.save();

        token.addGrant({
            roomJoin: true,
            room: room.name,
            canPublish: true,
            canPublishData: true
        });

        return res.status(200).json(
            new ApiResponse(200, {
                room: room,
                token: await token.toJwt(),
                sessionId: session._id?.toString(),
                livekitUrl: process.env.LIVEKIT_URL
            }, continueSession ? "New session created with previous context" : "Room created successfully")
        );
    } catch (error : any) {
        console.error(`Error in creating room ${error.message}`)
        return res.status(500).json(
            new ApiError(500,"Error from backend")
        )
    }
}


// const requestDemoRoom = async(req : Request, res : Response) => {
//     try {
//         const userId = req?.ip
//         if(!userId) {
//             return res.status(200).json(
//                 new ApiResponse(400,{},"You are not authorized to create a room")
//             )
//         }
        
//         const metadata = {
//             userId 
//         }
//         const {room, token} : {room : Room , token : AccessToken} = await createRoom(userId,metadata)
//         // console.log(room)
//         token.addGrant({ roomJoin: true, room: room.name, canPublish: true,
//             canPublishData: true, });
//         // await performRoomOperations(room)
//         console.log(token)
//         return res.status(200).json(
//             new ApiResponse(200, {
//             roomName: room,
//             token:  await token.toJwt(),
//             }, "Room created successfully")
//         );
//     } catch (error : any) {
//         console.error(`Error in creating room ${error.message}`)
//         return res.status(500).json(
//             new ApiError(500,"Error from backend")
//         )
//     }
// }




// const deleteDemoRoom = async(req : Request, res : Response) => {
//     try {
//         const userId = req?.ip
//         if(!userId){
//             throw Error("No user Id")
//         }
//         await roomService.deleteRoom(userId)
//         return res.status(200).json({
//             message : "Room deleted successfully."
//         })
//     } catch (error) {
//         console.log(error)
//         return res.status(200).json({
//             message : "Room deleted successfully."
//         })
//     }
// }



const requestRoomForClass = async(req : Request, res : Response) => {
    try {
        const userId = req?.user?._id
        const { continueSession, sessionId: existingSessionId, ...classData } = req.body || {};

        if(!userId) {
            return res.status(200).json(
                new ApiResponse(400,{},"You are not authorized to create a room")
            )
        }
        const user = await User.findById(userId)
        if(!user) {
            return res.status(200).json(
                new ApiResponse(400,{},"You are not authorized to create a room")
            )
        }

        let metadata = classData;
        let session: ISession;

        if (continueSession && existingSessionId) {
            // Continue with existing session
            console.log(`Continuing class session with existing session: ${existingSessionId}`);

            const existingSession = await Session.findById(existingSessionId);
            if (!existingSession || existingSession.userId !== userId.toString()) {
                return res.status(404).json(
                    new ApiResponse(404, {}, "Session not found or unauthorized")
                );
            }

            // Use the existing session regardless of status
            session = existingSession;

            // Update session status to active if it's not already
            if (session.status !== 'active') {
                session.status = 'active';
                await session.save();
            }

            // Use metadata from existing session
            metadata = {
                standard: existingSession.standard || classData.standard,
                subject: existingSession.subject || classData.subject,
                chapter: existingSession.chapter || classData.chapter,
                userId: userId.toString(),
                
            };
        } else {
            // Create a new session
            session = await Session.create({
                userId: userId.toString(),
                sessionType: "class",
                standard: metadata.standard,
                subject: metadata.subject,
                chapter: metadata.chapter,
                startTime: new Date(),
                status: "active",
                chatHistory: [],
                feedback: []
            }) as ISession;
        }

        const validateData = classRoomSchema.safeParse(metadata)
        if(!validateData.success) {
            return res.status(400).json(
                new ApiResponse(400,{},"Incorrect data format")
            )
        }

        if (!session._id) {
            throw new Error("Failed to create session");
        }
        const sessionId = session._id;
        metadata["userId"] = userId.toString();
        metadata["sessionId"] = sessionId?.toString();

        const {room, token} : {room : Room , token : AccessToken} = await createRoom(session._id?.toString() || "", metadata, true);

        // Update session with room name
        session.roomName = room.name;
        await session.save();

        token.addGrant({
            roomJoin: true,
            room: room.name,
            canPublish: true,
            canPublishData: true
        });

        const responseData = {
            room: room,
            token: await token.toJwt(),
            sessionId: session._id?.toString(),
            livekitUrl: process.env.LIVEKIT_URL_CLASS
        };

        console.log(`[CLASS] Sending response with livekitUrl: ${responseData.livekitUrl}`);

        return res.status(200).json(
            new ApiResponse(200, responseData, continueSession ? "New class session created with previous context" : "Room created successfully")
        );
    } catch (error : any) {
        console.error(`[CLASS] Error in creating room: ${error.message}`)
        console.error(`[CLASS] Full error:`, error)
        return res.status(500).json(
            new ApiError(500, error.message || "Error from backend")
        )
    }
}





const joinRoom = async(req: Request, res: Response) => {
    try {
        const userId: string = req?.user?._id;
        const { roomName } = req.body;

        if (!userId) {
            return res.status(200).json(
                new ApiResponse(400, {}, "You are not authorized to join a room")
            );
        }

        if (!roomName) {
            return res.status(400).json(
                new ApiResponse(400, {}, "Room name is required")
            );
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(200).json(
                new ApiResponse(400, {}, "You are not authorized to join a room")
            );
        }

        // Find the existing session by room name
        const session = await Session.findOne({ roomName, userId: userId.toString() });
        if (!session) {
            return res.status(404).json(
                new ApiResponse(404, {}, "Session not found for this room")
            );
        }

        // Create metadata for the existing session
        const metadata = {
            userId: userId.toString(),
            sessionId: session._id?.toString()
        };

        // Generate a new token for the existing room
        const token = new AccessToken(
            session.sessionType === "class" ? process.env.LIVEKIT_API_KEY_CLASS : process.env.LIVEKIT_API_KEY,
            session.sessionType === "class" ? process.env.LIVEKIT_API_SECRET_CLASS : process.env.LIVEKIT_API_SECRET,
            {
                identity: userId.toString(),
                ttl: '30m'
            }
        );

        token.addGrant({
            roomJoin: true,
            room: roomName,
            canPublish: true,
            canPublishData: true
        });

        return res.status(200).json(
            new ApiResponse(200, {
                token: await token.toJwt(),
                room: {
                    name: roomName,
                    sid: roomName
                },
                session: session,
                livekitUrl: session.sessionType === "class" ? process.env.LIVEKIT_URL_CLASS : process.env.LIVEKIT_URL
            }, "Successfully joined existing room")
        );

    } catch (error: any) {
        console.error(`Error joining room: ${error.message}`);
        return res.status(500).json(
            new ApiError(500, "Error joining room")
        );
    }
};

export {requestRoom, requestRoomForClass, joinRoom}

