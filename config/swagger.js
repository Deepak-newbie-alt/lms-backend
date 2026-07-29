const swaggerJsDoc=require('swagger-jsdoc');

const options={
    definition:{
        openapi:'3.0.0',
        info:{
            title:"College LMS Project",
            version:'1.0.0',
            description:"Backend API for managing users, courses, enrollments, assignments and attendance."
        },
        servers:[
            {
                url:"http://localhost:5000"
            }
        ]
    },
    apis:["./routes/*.js"]
}

const swaggerSpec=swaggerJsDoc(options);

module.exports=swaggerSpec;