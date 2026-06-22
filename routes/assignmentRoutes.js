const express=require("express");
const router=express.Router();

const {createAssignment,
    updateAssignment,
    deleteAssignment,
    assignmentDashboard,
    viewAssignment,
    viewThisAssignment}=require("../controllers/assignmentController");

const { auth, restrictTo } = require("../middlewares/authMiddleware");
const {validator}=require("../middlewares/validationMiddleware");

const {createAssignmentSchema}=require("../schemas/assignmentModel/createAssignmentSchema");
const {updateAssignmentSchema}=require("../schemas/assignmentModel/updateAssignmentSchema");
const {viewAssignmentQuerySchema}=require("../schemas/assignmentModel/viewAssignmentQuerySchema");

router.post("/create-assignment",auth,restrictTo("teacher"),validator(createAssignmentSchema),createAssignment);
router.patch("/update-assignment/:id",auth,restrictTo("teacher"),validator(updateAssignmentSchema),updateAssignment);
router.delete("/delete-assignment/:id",auth,restrictTo("teacher"),deleteAssignment);

router.get("/my",auth,restrictTo("student"),validator(viewAssignmentQuerySchema),viewAssignment);
router.get("/:id/stats",auth,restrictTo("teacher"),assignmentDashboard);
router.get("/:id",auth,restrictTo("student"),viewThisAssignment);

module.exports=router;