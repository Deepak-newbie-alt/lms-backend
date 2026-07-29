
const mongoose=require("mongoose");
jest.setTimeout(15000);

const {connectDB}=require("../config/db");
const { createAdmin } = require("./helpers/authentication/createAdmin");

// const User=require("../models/userModel");

async function clearDatabase() {
    const collections = mongoose.connection.collections;

    for (const key in collections) {
        await collections[key].deleteMany({});
    }
}

console.log("Jest setup loaded")
beforeAll(async () => {
    await connectDB();
    console.log(mongoose.connection.readyState);
});

afterAll(async () => {
    await mongoose.disconnect();
    await new Promise(resolve => setTimeout(resolve, 100));
});

beforeEach(async()=>{
    await clearDatabase();
    await createAdmin();
})

afterEach(async() => {
    jest.clearAllMocks();
    await clearDatabase();
});