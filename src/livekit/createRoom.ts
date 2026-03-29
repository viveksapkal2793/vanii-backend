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
      emptyTimeout: 60 * 5,
      maxParticipants: 10,
      departureTimeout: 60 * 2,
      metadata: JSON.stringify(metadata),
    };

    const token = generateAccessToken(roomName, forClass);
    
    const service = forClass ? roomServiceClass : roomService;

    if (!service) {
      throw new Error(`LiveKit ${forClass ? 'class' : 'learning'} service not initialized`);
    }

    let room: Room;
    const allRooms: Room[] = await service.listRooms([roomName]);
    console.log(`[${forClass ? 'CLASS' : 'LEARNING'}] Rooms found: ${allRooms.length}`);
    
    if (allRooms.length > 0) {
      room = allRooms[0];

      try {
        const existingMetadata: classSchema = JSON.parse(room.metadata);
        console.log(`[${forClass ? 'CLASS' : 'LEARNING'}] Existing metadata:`, existingMetadata);
        console.log(`[${forClass ? 'CLASS' : 'LEARNING'}] New metadata:`, metadata);
        
        if (allKeysEqual(existingMetadata, metadata)) {
          console.log(`[${forClass ? 'CLASS' : 'LEARNING'}] Room already exists with matching metadata`);
          return { room, token };
        }
      } catch (e) {
        console.warn(`[${forClass ? 'CLASS' : 'LEARNING'}] Failed to parse existing room metadata:`, e);
      }

      // If metadata doesn't match or can't be parsed, recreate the room
      try {
        await service.deleteRoom(roomName);
        console.log(`[${forClass ? 'CLASS' : 'LEARNING'}] Deleted existing room: ${roomName}`);
      } catch (error) {
        console.log(`[${forClass ? 'CLASS' : 'LEARNING'}] Error deleting room:`, error);
      }
      room = await service.createRoom(opts);
    } else {
      console.log(`[${forClass ? 'CLASS' : 'LEARNING'}] Creating new room: ${roomName}`);
      room = await service.createRoom(opts);
    }
    
    console.log(`\n\n[${forClass ? 'CLASS' : 'LEARNING'}] Room created successfully:`);
    console.log("-------------");
    console.log(opts);
    console.log("-------------\n\n");
    
    return { room, token };
  } catch (error) {
    console.error(`[${forClass ? 'CLASS' : 'LEARNING'}] Failed to create or fetch room:`, error);
    throw error;
  }
};
  

const performRoomOperations = async (room : Room) => {
   
}



export {createRoom,performRoomOperations}