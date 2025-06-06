import { connectDB } from "./db/index.js";
import { app } from "./app.js";
import { PORT } from "./constant.js";
import { initializeRoomService, initializeRoomServiceForClass } from "./livekit/configure.js";






const port = PORT || 8080



connectDB().then(async () =>{
    app.on("error" , (error) =>{
        console.log("Error in app")
        throw(error)
    })
    await initializeRoomService()
    await initializeRoomServiceForClass()
    console.log("Room services initialized successfully.")
    const server = app.listen(port ,'0.0.0.0', () =>{
        console.log("App is listening at port " + port)
    })
}).catch(error => {
    console.log('Mongo DB connection failed')
    throw(error)
})


