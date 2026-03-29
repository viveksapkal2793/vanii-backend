import { RoomServiceClient, AccessToken, Room } from 'livekit-server-sdk';
import { LIVEKIT_API_KEY, LIVEKIT_API_SECRET, LIVEKIT_URL, LIVEKIT_URL_CLASS, LIVEKIT_API_KEY_CLASS, LIVEKIT_API_SECRET_CLASS } from '../constant.js';
import crypto from "crypto"


let roomService: RoomServiceClient;
let roomServiceClass: RoomServiceClient

async function initializeRoomService() {
  const { RoomServiceClient } = await import('livekit-server-sdk');
  try {
    roomService = new RoomServiceClient(LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET);
    console.log('[LEARNING] RoomService initialized with URL:', LIVEKIT_URL);
  } catch (error) {
    console.error('[LEARNING] Failed to initialize RoomService:', error);
  }
}

async function initializeRoomServiceForClass() {
  const { RoomServiceClient } = await import('livekit-server-sdk');
  try {
    roomServiceClass = new RoomServiceClient(LIVEKIT_URL_CLASS, LIVEKIT_API_KEY_CLASS, LIVEKIT_API_SECRET_CLASS);
    console.log('[CLASS] RoomServiceClass initialized with URL:', LIVEKIT_URL_CLASS);
  } catch (error) {
    console.error('[CLASS] Failed to initialize RoomServiceClass:', error);
  }
}


function generateAccessToken(userId : string, forClass=false) {
  console.log(`[${forClass ? 'CLASS' : 'LEARNING'}] Generating access token for user: ${userId}`)
  const apiKey = forClass ? LIVEKIT_API_KEY_CLASS : LIVEKIT_API_KEY;
  const apiSecret = forClass ? LIVEKIT_API_SECRET_CLASS : LIVEKIT_API_SECRET;
  
  if (!apiKey || !apiSecret) {
    console.error(`[${forClass ? 'CLASS' : 'LEARNING'}] Missing API credentials!`, {
      apiKeySet: !!apiKey,
      apiSecretSet: !!apiSecret
    });
  }
  
  return new AccessToken(apiKey, apiSecret, {
    identity: userId,
    ttl: '30m'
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