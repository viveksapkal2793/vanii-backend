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
          emptyTimeout: 60*15, 
          maxParticipants: 10,
          departureTimeout : 60*5,
          metadata : JSON.stringify(metadata)
        };

       let room : Room;
       const token = generateAccessToken(roomName,forClass)
       const allRooms : Room[] = forClass ? await roomServiceClass.listRooms([roomName]) : await roomService.listRooms([roomName])
       if(allRooms && allRooms.length>0) {
          room = allRooms[0]
       }
       else {
          room  = forClass ? await roomServiceClass.createRoom(opts) : await roomService.createRoom(opts)
       }
      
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