const {z}=require("zod");

const branches=["CSE","ECE","ME","CE"];


const departments=[
  "CSE",
  "IT",
  "EE",
  "ME",
  "CE",
  "BA",
  "ECO",
  "AF",
  "PSY",
  "SOC",
  "POL",
  "LAW",
  "EDU",
  "NUR",
  "PH"
];
const designations=[
  "HOD",
  "PR",
  "AP",
  "ASP",
  "LP",
  "TA",
  "RA",
  "DEAN",
  "COORD",
  "MENTOR",
  "INSTR",
  "TUTOR"
];

const studentProfileSchema=z.object({
    body:z.object({
        semester:z
        .coerce.number()
        .min(1,"Please put a valid semester number")
        .max(8,"Please put a valid semester number")
        .default(1),
        branch:z
        .enum(branches),
        cgpa:z
        .coerce.number()
        .min(0,"Please put valid grade average")
        .max(10,'Please put valid grade average'),
        status:z
        .enum(["active","graduated","suspended","retired"])
        .default("active")
    })
})

const teacherProfileSchema=z.object({
    body:z.object({
        department:z
        .enum(departments),
        designation:z
        .enum(designations),
        experienceYears:z
        .coerce.number()
        .int("Experience must be integer")
        .min(0,"Invaid experience input")
        .default(0),
        status:z
        .enum(["active","retired","resigned","terminated"])
        .default("active")
    })
})

module.exports={studentProfileSchema,teacherProfileSchema};