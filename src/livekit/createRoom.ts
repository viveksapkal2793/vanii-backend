import { generateAccessToken, roomService } from "./configure.js";
import { Room,WebhookReceiver } from "livekit-server-sdk";



const createRoom = async (roomName : string) => {
  console.log(roomName)
    try {
      const opts = {
          name: roomName,
          emptyTimeout: 60*60, // 1 minute
          maxParticipants: 1,
        };
       const room : Room = await roomService.createRoom(opts)
       const token = generateAccessToken(roomName)
       return {room,token}
    } catch (error) {
        console.log(error)
        throw error
    }
}  

const performRoomOperations = async (room : Room) => {
   
}



export {createRoom,performRoomOperations}