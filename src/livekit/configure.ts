import { RoomServiceClient, AccessToken, Room } from 'livekit-server-sdk';
import { LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_URL, LIVEKIT_URL_CLASS, LIVEKIT_API_KEY_CLASS, LIVEKIT_API_SECRET_CLASS } from '../constant.js';
import crypto from "crypto"


console.log(LIVEKIT_API_KEY)
console.log(LIVEKIT_API_SECRET)
console.log(LIVEKIT_URL)
let roomService: RoomServiceClient;
let roomServiceClass: RoomServiceClient

async function initializeRoomService() {
  const { RoomServiceClient } = await import('livekit-server-sdk');
  roomService = new RoomServiceClient(LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
}

async function initializeRoomServiceForClass() {
  const { RoomServiceClient } = await import('livekit-server-sdk');
  roomServiceClass = new RoomServiceClient(LIVEKIT_URL_CLASS, LIVEKIT_API_KEY_CLASS, LIVEKIT_API_SECRET_CLASS);
}


function generateAccessToken(userId : string, forClass=false) {
  console.log("In generate access token")
  console.log(forClass)
  console.log(LIVEKIT_API_KEY,LIVEKIT_API_SECRET)
  return new AccessToken(forClass ? LIVEKIT_API_KEY_CLASS : LIVEKIT_API_KEY,forClass ? LIVEKIT_API_SECRET_CLASS :LIVEKIT_API_SECRET,{
    identity : userId,
    ttl : '30m'
  })
}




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


export {generateAccessToken,deleteRoom,initializeRoomService,roomService,initializeRoomServiceForClass,roomServiceClass};