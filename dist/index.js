"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./db/index");
const dotenv_1 = __importDefault(require("dotenv"));
const app_js_1 = require("./app.js");
dotenv_1.default.config({ path: "./.env" });
const port = process.env.PORT || 8000;
(0, index_1.connectDB)().then(() => {
    app_js_1.app.on("error", (error) => {
        console.log("Error in app");
        throw (error);
    });
    app_js_1.app.listen(port, '0.0.0.0', () => {
        console.log("App is listening at port " + port);
    });
}).catch(error => {
    console.log('Mongo DB connection failed');
    throw (error);
});
