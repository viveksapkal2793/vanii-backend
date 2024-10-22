import { Room, ParticipantInfo } from "livekit-server-sdk";


interface WebhookEvent {
    event: 'participant_left';
    room: Room;
    participant: ParticipantInfo;
  }

export {WebhookEvent}