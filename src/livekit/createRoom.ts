import { generateAccessToken,roomService,roomServiceClass } from "./configure.js";
import { Room,WebhookReceiver } from "livekit-server-sdk";



interface classSchema {
  userId : string,
  sessionId : string,
  standard? : number,
  subject? : string,
  chapter? : string
}


const allKeysEqual = (obj1: classSchema, obj2: classSchema): boolean => {
  const keys1 = Object.keys(obj1) as (keyof classSchema)[]
  const keys2 = Object.keys(obj2) as (keyof classSchema)[]

  if (keys1.length !== keys2.length) return false;

  for (const key of keys1) {
    if (!(key in obj2) || obj1[key] !== obj2[key]) {
      return false;
    }
  }

  return true;
};

const createRoom = async (roomName: string, metadata: classSchema, forClass = false) => {
  try {
    const opts = {
      name: roomName,
      emptyTimeout: 60 * 15,
      maxParticipants: 10,
      departureTimeout: 60 * 5,
      metadata: JSON.stringify(metadata),
    };

    const token = generateAccessToken(roomName, forClass);
    
    const service = forClass ? roomServiceClass : roomService;

    let room: Room;
    const allRooms: Room[] = await service.listRooms([roomName]);
    console.log(allRooms.length)
    if (allRooms.length > 0) {
      room = allRooms[0];

      try {
        const existingMetadata: classSchema = JSON.parse(room.metadata);
        console.log(existingMetadata,metadata)
        // console.log(room)
        if (allKeysEqual(existingMetadata, metadata)) {
          // console.log("Room already exists");
          // console.log(room);
          return { room, token };
        }
      } catch (e) {
        console.warn("Failed to parse existing room metadata:", e);
        // Proceed to recreate the room
      }

      // If metadata doesn't match or can't be parsed, recreate the room
      try {
        await service.deleteRoom(roomName);
      } catch (error) {
        console.log(error)
      }
      room = await service.createRoom(opts);
    } else {
      room = await service.createRoom(opts);
    }
    console.log(token)
    return { room, token };
  } catch (error) {
    console.error("Failed to create or fetch room:", error);
    throw error;
  }
};
  

const performRoomOperations = async (room : Room) => {
   
}



export {createRoom,performRoomOperations}