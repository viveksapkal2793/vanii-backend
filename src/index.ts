import { connectDB }  from "./db/index";
import dotenv from "dotenv";
import { app } from "./app.js";


dotenv.config({path : "./.env"})



const port = process.env.PORT || 8000


connectDB().then(() =>{
    app.on("error" , (error) =>{
        console.log("Error in app")
        throw(error)
    })
    const server = app.listen(port ,'0.0.0.0', () =>{
        console.log("App is listening at port " + port)
    })
}).catch(error => {
    console.log('Mongo DB connection failed')
    throw(error)
})


