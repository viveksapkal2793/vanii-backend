import { Request, Response } from "express";
import ApiResponse from "../utils/apiResponse.js";
import { User } from "../models/user.Schema.js";
import { createRoom, performRoomOperations } from "../livekit/createRoom.js";
import ApiError from "../utils/apiError.js";
import { AccessToken, Room } from "livekit-server-sdk";
import { roomService } from "../livekit/configure.js";
import classRoomSchema from "../schema/classroomSchema.js";

const requestRoom = async(req : Request, res : Response) => {
    try {
        const userId = req?.user?._id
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
        const metadata = {
            userId : user._id.toString()
        }
        const {room, token} : {room : Room , token : AccessToken} = await createRoom(user._id.toString(),metadata)
        // console.log(room)
        token.addGrant({ roomJoin: true, room: room.name, canPublish: true,
            canPublishData: true, });
        // await performRoomOperations(room)
        // console.log(token)
        return res.status(200).json(
            new ApiResponse(200, {
            roomName: room,
            token:  await token.toJwt(),
            }, "Room created successfully")
        );
    } catch (error : any) {
        console.error(`Error in creating room ${error.message}`)
        return res.status(500).json(
            new ApiError(500,"Error from backend")
        )
    }
}


const requestDemoRoom = async(req : Request, res : Response) => {
    try {
        const userId = req?.ip
        if(!userId) {
            return res.status(200).json(
                new ApiResponse(400,{},"You are not authorized to create a room")
            )
        }
        
        const metadata = {
            userId 
        }
        const {room, token} : {room : Room , token : AccessToken} = await createRoom(userId,metadata)
        // console.log(room)
        token.addGrant({ roomJoin: true, room: room.name, canPublish: true,
            canPublishData: true, });
        // await performRoomOperations(room)
        console.log(token)
        return res.status(200).json(
            new ApiResponse(200, {
            roomName: room,
            token:  await token.toJwt(),
            }, "Room created successfully")
        );
    } catch (error : any) {
        console.error(`Error in creating room ${error.message}`)
        return res.status(500).json(
            new ApiError(500,"Error from backend")
        )
    }
}




const deleteDemoRoom = async(req : Request, res : Response) => {
    try {
        const userId = req?.ip
        if(!userId){
            throw Error("No user Id")
        }
        await roomService.deleteRoom(userId)
        return res.status(200).json({
            message : "Room deleted successfully."
        })
    } catch (error) {
        console.log(error)
        return res.status(200).json({
            message : "Room deleted successfully."
        })
    }
}



const requestRoomForClass = async(req : Request, res : Response) => {
    try {
        const userId = req?.user?._id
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
        const metadata = req.body
        const validateData = classRoomSchema.safeParse(metadata)
        if(!validateData.success) {
            return res.status(400).json(
                new ApiResponse(400,{},"Incorrect data format")
            )
        }
        metadata["userId"] = userId.toString()
        const {room, token} : {room : Room , token : AccessToken} = await createRoom(user._id.toString(),metadata,true)
        // console.log(room)
        token.addGrant({ roomJoin: true, room: room.name, canPublish: true,
            canPublishData: true, });
        // await performRoomOperations(room)
        // console.log(token)
        // console.log(token)
        return res.status(200).json(
            new ApiResponse(200, {
            roomName: room,
            token:  await token.toJwt(),
            }, "Room created successfully")
        );
    } catch (error : any) {
        console.error(`Error in creating room ${error.message}`)
        return res.status(500).json(
            new ApiError(500,"Error from backend")
        )
    }
}





export {requestRoom,requestDemoRoom,deleteDemoRoom,requestRoomForClass}

