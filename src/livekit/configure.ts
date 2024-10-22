import { RoomServiceClient, AccessToken, Room } from 'livekit-server-sdk';
import { LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_URL } from '../constant.js';


console.log(LIVEKIT_API_KEY)
console.log(LIVEKIT_API_SECRET)
console.log(LIVEKIT_URL)
let roomService: RoomServiceClient;

async function initializeRoomService() {
  const { RoomServiceClient } = await import('livekit-server-sdk');
  roomService = new RoomServiceClient(LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
}


function generateAccessToken(userId : string) {
  return new AccessToken(LIVEKIT_API_KEY,LIVEKIT_API_SECRET,{
    identity : userId,
  })
}

initializeRoomService().catch(console.error);


async function deleteRoom(room: Room, duration: number) {
  // Ensure roomService exists and is accessible before setting the timeout
  if (!roomService) {
    console.log('Room service is not available');
    return;
  }

  // Delay the room deletion by the given duration
  setTimeout(async () => {
    try {
      await roomService.deleteRoom(room.name);
      console.log(`Successfully deleted room: ${room.name}`);
    } catch (error) {
      console.error(`Error deleting room: ${room.name}. Error:`, error);
    }
  }, duration);
}


export { roomService,generateAccessToken,deleteRoom };