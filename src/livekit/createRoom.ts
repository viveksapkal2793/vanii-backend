import { generateAccessToken,roomService,roomServiceClass } from "./configure.js";
import { Room,WebhookReceiver } from "livekit-server-sdk";



interface classSchema {
  userId : string
  standard? : number,
  subject? : string,
  chapter? : string
}


const createRoom = async (roomName : string,metadata : classSchema,forClass=false) => {
  // console.log(roomName)
    try {
      const opts = {
          name: roomName,
          emptyTimeout: 60*10, 
          maxParticipants: 2,
          departureTimeout : 60*5,
          metadata : JSON.stringify(metadata)
        };
       const room : Room = forClass ? (await roomServiceClass.createRoom(opts)) : (await roomService.createRoom(opts))
       const token = generateAccessToken(roomName,forClass)
      //  console.log(room)
       return {room,token}
    } catch (error) {
        console.log(error)
        throw error
    }
}  

const performRoomOperations = async (room : Room) => {
   
}



export {createRoom,performRoomOperations}