const {createAuthenticatedUser}=require("../authentication/createAuthenticatedUser");
const createEnrollment = require("./createEnrollment");

async function enrollStudents(courseId,count=3){
    const students=[];
    for(let i=1;i<=count;i++){
        const {data: userData}=await createAuthenticatedUser();
        const userToken=userData.accessToken;

        await createEnrollment(courseId,userToken);
        students.push(userData);
    }

    return students;
}

module.exports={enrollStudents};