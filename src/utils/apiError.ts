class ApiError extends Error{
    statusCode : number
    message : string
    errors : any = []
    success : boolean
    data : null
    constructor(
        statusCode : number, 
        message : string = "Something went wrong",
        errors : any = [],
        stack : string = ""){
            super(message)
            this.statusCode = statusCode
            this.data = null
            this.message = message
            this.success = false
            this.errors = errors
            if(this.stack){
                this.stack = stack
            }
            else{
                Error.captureStackTrace(this,this.constructor)
            }
            
        }
        toJSON() {
            return {
                statusCode: this.statusCode,
                message: this.message,
                errors: this.errors,
                success: this.success,
                data: this.data,
            };
        }
}

export default  ApiError